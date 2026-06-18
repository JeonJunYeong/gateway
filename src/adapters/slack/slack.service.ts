import { Inject, Injectable, LoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { SOURCE } from '../../common/constants/source.constants';
import { InvalidPayloadException } from '../../common/exceptions';
import { EventNormalizerService } from '../../gateway/services/event-normalizer.service';
import { PublisherService } from '../../publisher/publisher.service';
import { SlackEventPayloadDto } from './dto/slack-event.dto';

@Injectable()
export class SlackService {
  constructor(
    private readonly configService: ConfigService,
    private readonly normalizer: EventNormalizerService,
    private readonly publisher: PublisherService,
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {}

  async handleEvent(payload: SlackEventPayloadDto): Promise<Record<string, unknown>> {
    if (payload.type === 'url_verification') {
      this.logger.log('Slack URL verification challenge received');
      return { challenge: payload.challenge };
    }

    if (payload.type !== 'event_callback' || !payload.event) {
      this.logger.warn('Unsupported Slack event type', { type: payload.type });
      return { ok: true };
    }

    const { event } = payload;

    if (event.type !== 'message' || !event.text) {
      return { ok: true };
    }

    if ((event as any).bot_id || (event as any).subtype) {
      return { ok: true };
    }

    if (!event.user) {
      throw new InvalidPayloadException('Missing user in Slack event');
    }

    const gatewayEvent = this.normalizer.normalize({
      source: SOURCE.SLACK,
      userId: event.user,
      channelId: event.channel,
      message: event.text,
      metadata: {
        teamId: payload.team_id,
        eventType: event.type,
        channelType: event.channel_type,
        ts: event.ts,
      },
    });

    await this.publisher.publish(gatewayEvent);

    return { ok: true };
  }
}
