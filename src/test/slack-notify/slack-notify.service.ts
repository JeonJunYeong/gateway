import { Inject, Injectable, InternalServerErrorException, LoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { SlackNotifyRequestDto } from './dto/slack-notify-request.dto';

@Injectable()
export class SlackNotifyService {
  constructor(
    private readonly configService: ConfigService,
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {}

  async send(dto: SlackNotifyRequestDto): Promise<void> {
    const webhookUrl = this.configService.get<string>('slack.incomingWebhookUrl');

    if (!webhookUrl) {
      throw new InternalServerErrorException('SLACK_INCOMING_WEBHOOK_URL is not configured');
    }

    const payload: Record<string, unknown> = { text: dto.text };

    if (dto.username) payload.username = dto.username;
    if (dto.icon_emoji) payload.icon_emoji = dto.icon_emoji;
    if (dto.channel) payload.channel = dto.channel;

    try {
      await axios.post(webhookUrl, payload, {
        headers: { 'Content-Type': 'application/json' },
      });

      this.logger.log('[SlackNotify] 메시지 발송 성공', { text: dto.text, channel: dto.channel });
    } catch (error: any) {
      const status = error.response?.status;
      const data = error.response?.data;

      this.logger.error('[SlackNotify] 메시지 발송 실패', { status, data, message: error.message });

      throw new InternalServerErrorException(`Slack webhook 전송 실패: ${data ?? error.message}`);
    }
  }
}
