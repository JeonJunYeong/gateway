import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { GatewayEvent } from '../interfaces/gateway-event.interface';

export interface NormalizeOptions {
  source: string;
  userId: string;
  userName?: string;
  channelId?: string;
  channelName?: string;
  message: string;
  attachments?: GatewayEvent['attachments'];
  metadata?: Record<string, unknown>;
}

@Injectable()
export class EventNormalizerService {
  normalize(options: NormalizeOptions): GatewayEvent {
    return {
      eventId: uuidv4(),
      source: options.source,
      userId: options.userId,
      userName: options.userName,
      channelId: options.channelId,
      channelName: options.channelName,
      message: options.message,
      attachments: options.attachments,
      metadata: options.metadata,
      receivedAt: new Date().toISOString(),
    };
  }
}
