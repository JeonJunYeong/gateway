import { Inject, Injectable, LoggerService } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { AgentIntegrationService } from './agent-integration.service';
import { ConversationMemoryService } from './conversation-memory.service';
import { SlackAppEventPayloadDto } from './dto';
import { EventDedupService } from './event-dedup.service';
import { ConversationMessage } from './interfaces';
import { SlackAppService } from './slack-app.service';

/**
 * Slack App Home 메시지 처리 핵심 서비스.
 *
 * 처리 흐름:
 * 1. 봇/중복/비DM 이벤트 필터링
 * 2. "처리 중..." 메시지 전송 (UX 개선)
 * 3. 대화 이력 조회
 * 4. Agent 실행
 * 5. 응답 메시지로 업데이트
 * 6. 대화 이력 저장
 */
@Injectable()
export class SlackMessageHandlerService {
  constructor(
    private readonly slackAppService: SlackAppService,
    private readonly agentIntegrationService: AgentIntegrationService,
    private readonly conversationMemoryService: ConversationMemoryService,
    private readonly eventDedupService: EventDedupService,
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {}

  async handleMessage(payload: SlackAppEventPayloadDto): Promise<void> {
    const { event, event_id } = payload;

    if (!event?.user || !event.text || !event.channel || !event.ts) {
      return;
    }

    // 봇 메시지 무시
    if (event.bot_id || event.subtype) {
      return;
    }

    // App Home(DM) 채널만 처리
    if (event.channel_type !== 'im') {
      return;
    }

    // 중복 이벤트 방지
    if (event_id && this.eventDedupService.isDuplicate(event_id)) {
      this.logger.warn({ event_id }, 'SlackMessageHandlerService: duplicate event ignored');
      return;
    }

    const { user: userId, text: userMessage, channel: channelId } = event;

    this.logger.log(
      { userId, channelId, eventId: event_id },
      'SlackMessageHandlerService.handleMessage',
    );

    // 진행 중 메시지 전송
    const processingTs = await this.slackAppService.sendMessage(
      channelId,
      '요청을 처리 중입니다... ⏳',
    );

    try {
      // 대화 이력 조회
      const context = this.conversationMemoryService.getContext(userId, channelId);

      // 사용자 메시지를 이력에 추가
      const userEntry: ConversationMessage = {
        role: 'user',
        content: userMessage,
        timestamp: new Date().toISOString(),
      };
      this.conversationMemoryService.addMessage(userId, channelId, userEntry);

      // Agent 실행
      const agentOutput = await this.agentIntegrationService.run({
        userId,
        channelId,
        message: userMessage,
        conversationHistory: context.messages,
      });

      // 응답 텍스트 구성
      const responseText = this.buildResponseText(
        agentOutput.answer,
        agentOutput.suggestedActions,
      );

      // "처리 중..." 메시지를 응답으로 업데이트
      if (processingTs) {
        await this.slackAppService.updateMessage(channelId, processingTs, responseText);
      } else {
        await this.slackAppService.sendMessage(channelId, responseText);
      }

      // 어시스턴트 응답을 이력에 추가
      const assistantEntry: ConversationMessage = {
        role: 'assistant',
        content: agentOutput.answer,
        timestamp: new Date().toISOString(),
      };
      this.conversationMemoryService.addMessage(userId, channelId, assistantEntry);

      this.logger.log(
        {
          userId,
          toolsExecuted: agentOutput.toolExecutionLogs.map((l) => l.toolName),
        },
        'SlackMessageHandlerService.handleMessage completed',
      );
    } catch (error) {
      this.logger.error(
        { userId, channelId, error },
        'SlackMessageHandlerService.handleMessage error',
      );

      const errorText =
        '죄송합니다. 요청 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요. 🙏';

      if (processingTs) {
        await this.slackAppService.updateMessage(channelId, processingTs, errorText);
      } else {
        await this.slackAppService.sendMessage(channelId, errorText);
      }
    }
  }

  private buildResponseText(answer: string, suggestedActions?: string[]): string {
    if (!suggestedActions?.length) {
      return answer;
    }

    return `${answer}\n\n💡 *다음 작업을 요청해보세요:*\n${suggestedActions.map((a) => `• ${a}`).join('\n')}`;
  }
}
