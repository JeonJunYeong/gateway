export interface Attachment {
  type: string;
  url?: string;
  name?: string;
  mimeType?: string;
  size?: number;
}

export interface GatewayEvent {
  eventId: string;
  source: string;

  userId: string;
  userName?: string;

  channelId?: string;
  channelName?: string;

  message: string;

  attachments?: Attachment[];

  metadata?: Record<string, unknown>;

  receivedAt: string;
}
