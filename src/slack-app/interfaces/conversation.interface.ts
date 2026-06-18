import { ConversationMessage } from './agent.interface';

export interface ConversationContext {
  userId: string;
  channelId: string;
  conversationId: string;
  messages: ConversationMessage[];
  createdAt: string;
  updatedAt: string;
}
