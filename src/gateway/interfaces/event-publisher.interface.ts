import { GatewayEvent } from './gateway-event.interface';

export interface EventPublisher {
  publish(event: GatewayEvent): Promise<void>;
}
