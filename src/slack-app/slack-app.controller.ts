import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SlackAppEventPayloadDto } from './dto';
import { SlackMessageHandlerService } from './slack-message-handler.service';

@ApiTags('Slack App Home')
@Controller()
export class SlackAppController {
  constructor(private readonly messageHandlerService: SlackMessageHandlerService) {}

  @Post('/slack/events')
  @ApiOperation({
    summary: 'Slack App Home 이벤트 수신',
    description:
      'url_verification 및 message.im 이벤트를 처리한다. ' +
      'Slack의 3초 응답 제한에 대응하기 위해 메시지 처리는 비동기로 수행한다.',
  })
  async handle(@Body() body: SlackAppEventPayloadDto): Promise<Record<string, unknown>> {
    // URL 검증 (Slack Event API 등록 시 최초 1회 호출)
    if (body.type === 'url_verification') {
      return { challenge: body.challenge };
    }

    // 메시지 이벤트는 비동기 처리 — Slack 3초 타임아웃 대응
    if (body.type === 'event_callback') {
      this.messageHandlerService.handleMessage(body).catch(() => {
        // 에러는 SlackMessageHandlerService 내부에서 로깅 및 사용자 알림 처리
      });
    }

    return { ok: true };
  }
}
