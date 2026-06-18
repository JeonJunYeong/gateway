import { Inject, Injectable, LoggerService } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { GATEWAY_EVENTS } from '../common/constants/event.constants';
import { GatewayEvent } from '../gateway/interfaces/gateway-event.interface';
import { EventPublisher } from '../gateway/interfaces/event-publisher.interface';

@Injectable()
export class PublisherService implements EventPublisher {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {}

  async publish(event: GatewayEvent): Promise<void> {
    this.logger.log('Publishing gateway event', {
      eventId: event.eventId,
      source: event.source,
      userId: event.userId,
      message: event.message,
      receivedAt: event.receivedAt,
    });

    this.eventEmitter.emit(GATEWAY_EVENTS.EVENT_RECEIVED, event);
  }
}
