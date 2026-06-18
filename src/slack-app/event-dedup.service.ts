import { Injectable } from '@nestjs/common';

/**
 * Slack은 동일 이벤트를 중복 발송할 수 있다.
 * event_id 기준으로 5분간 중복 처리를 방지한다.
 */
@Injectable()
export class EventDedupService {
  private readonly processedEvents = new Map<string, number>();
  private readonly TTL_MS = 5 * 60 * 1000; // 5분

  isDuplicate(eventId: string): boolean {
    this.cleanup();

    if (this.processedEvents.has(eventId)) {
      return true;
    }

    this.processedEvents.set(eventId, Date.now());
    return false;
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [id, timestamp] of this.processedEvents.entries()) {
      if (now - timestamp > this.TTL_MS) {
        this.processedEvents.delete(id);
      }
    }
  }
}
