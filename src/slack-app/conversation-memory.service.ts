import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { ConversationContext, ConversationMessage } from './interfaces';

/**
 * 사용자별 대화 상태를 인메모리로 관리한다.
 * 향후 Redis 또는 DB 기반으로 교체 가능하도록 메서드 단위로 분리한다.
 */
@Injectable()
export class ConversationMemoryService {
  private readonly conversations = new Map<string, ConversationContext>();
  private readonly MAX_HISTORY = 20;

  getContext(userId: string, channelId: string): ConversationContext {
    const key = this.buildKey(userId, channelId);

    if (!this.conversations.has(key)) {
      const now = new Date().toISOString();
      this.conversations.set(key, {
        userId,
        channelId,
        conversationId: uuidv4(),
        messages: [],
        createdAt: now,
        updatedAt: now,
      });
    }

    return this.conversations.get(key)!;
  }

  addMessage(userId: string, channelId: string, message: ConversationMessage): void {
    const context = this.getContext(userId, channelId);

    context.messages.push(message);

    if (context.messages.length > this.MAX_HISTORY) {
      context.messages = context.messages.slice(-this.MAX_HISTORY);
    }

    context.updatedAt = new Date().toISOString();
  }

  clearContext(userId: string, channelId: string): void {
    this.conversations.delete(this.buildKey(userId, channelId));
  }

  private buildKey(userId: string, channelId: string): string {
    return `${userId}:${channelId}`;
  }
}
