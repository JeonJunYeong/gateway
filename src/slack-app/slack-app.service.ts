import { Inject, Injectable, LoggerService, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WebClient } from '@slack/web-api';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';

@Injectable()
export class SlackAppService implements OnModuleInit {
  private client: WebClient;

  constructor(
    private readonly configService: ConfigService,
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {}

  onModuleInit() {
    const token = this.configService.get<string>('slack.botToken');
    this.client = new WebClient(token);
    
  }

  /**
   * 채널에 새 메시지를 전송하고 메시지 ts를 반환한다.
   * ts는 이후 updateMessage 호출 시 사용한다.
   */
  async sendMessage(channel: string, text: string): Promise<string | undefined> {
    try {
      const response = await this.client.chat.postMessage({ channel: 'C0BB9L04Y9Z',
  text: 'bye', });
      return response.ts;
    } catch (err) {
      this.logger.error({ channel, err }, 'SlackAppService.sendMessage error');
      return undefined;
    }
  }

  /**
   * 스레드에 답글을 전송한다.
   */
  async sendThreadMessage(
    channel: string,
    threadTs: string,
    text: string,
  ): Promise<string | undefined> {
    try {
      const response = await this.client.chat.postMessage({
        channel,
        text,
        thread_ts: threadTs,
      });
      return response.ts;
    } catch (err) {
      this.logger.error({ channel, threadTs, err }, 'SlackAppService.sendThreadMessage error');
      return undefined;
    }
  }

  /**
   * 기존 메시지를 수정한다.
   * "처리 중..." 메시지를 최종 응답으로 교체할 때 사용한다.
   */
  async updateMessage(channel: string, ts: string, text: string): Promise<void> {
    try {
      await this.client.chat.update({ channel, ts, text });
    } catch (err) {
      this.logger.error({ channel, ts, err }, 'SlackAppService.updateMessage error');
    }
  }
}
