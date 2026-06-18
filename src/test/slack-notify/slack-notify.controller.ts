import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SlackNotifyRequestDto } from './dto/slack-notify-request.dto';
import { SlackNotifyService } from './slack-notify.service';

@ApiTags('Test - Slack Notify')
@Controller('test/slack-notify')
export class SlackNotifyController {
  constructor(private readonly slackNotifyService: SlackNotifyService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '[테스트] Slack Incoming Webhook 발송',
    description: '요청받은 메시지를 설정된 Slack Incoming Webhook URL로 전달합니다.',
  })
  @ApiResponse({ status: 200, description: '발송 성공' })
  @ApiResponse({ status: 500, description: 'Webhook URL 미설정 또는 Slack 전송 오류' })
  async sendToSlack(@Body() dto: SlackNotifyRequestDto): Promise<{ ok: boolean }> {
    await this.slackNotifyService.send(dto);
    return { ok: true };
  }
}
