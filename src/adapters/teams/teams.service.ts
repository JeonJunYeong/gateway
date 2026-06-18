import { Inject, Injectable, LoggerService } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { SOURCE } from '../../common/constants/source.constants';
import { InvalidPayloadException } from '../../common/exceptions';
import { EventNormalizerService } from '../../gateway/services/event-normalizer.service';
import { PublisherService } from '../../publisher/publisher.service';
import { TeamsEventPayloadDto } from './dto/teams-event.dto';

@Injectable()
export class TeamsService {
  constructor(
    private readonly normalizer: EventNormalizerService,
    private readonly publisher: PublisherService,
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {}

  async handleEvent(payload: TeamsEventPayloadDto): Promise<Record<string, unknown>> {
    if (payload.type !== 'message') {
      this.logger.log('Skipping non-message Teams activity', { type: payload.type });
      return { ok: true };
    }

    if (!payload.from?.id) {
      throw new InvalidPayloadException('Missing from.id in Teams event');
    }

    if (!payload.text) {
      return { ok: true };
    }

    const gatewayEvent = this.normalizer.normalize({
      source: SOURCE.TEAMS,
      userId: payload.from.id,
      userName: payload.from.name,
      channelId: payload.conversation?.id,
      channelName: payload.conversation?.name,
      message: payload.text,
      metadata: {
        activityId: payload.id,
        serviceUrl: payload.serviceUrl,
        channelId: payload.channelId,
        channelData: payload.channelData,
      },
    });

    await this.publisher.publish(gatewayEvent);

    return { ok: true };
  }
}
