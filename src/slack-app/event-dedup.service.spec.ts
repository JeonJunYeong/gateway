import { EventDedupService } from './event-dedup.service';

describe('EventDedupService', () => {
  let service: EventDedupService;

  beforeEach(() => {
    service = new EventDedupService();
  });

  describe('isDuplicate', () => {
    it('처음 호출된 eventId는 중복이 아니다', () => {
      expect(service.isDuplicate('Ev-001')).toBe(false);
    });

    it('동일 eventId 두 번째 호출은 중복이다', () => {
      service.isDuplicate('Ev-002');
      expect(service.isDuplicate('Ev-002')).toBe(true);
    });

    it('서로 다른 eventId는 중복이 아니다', () => {
      service.isDuplicate('Ev-003');
      expect(service.isDuplicate('Ev-004')).toBe(false);
    });

    it('TTL 이후에는 중복으로 처리되지 않는다', () => {
      // TTL_MS를 직접 조작하여 만료 처리
      const ttl = (service as any).TTL_MS;
      service.isDuplicate('Ev-005');

      // processedEvents 맵의 타임스탬프를 TTL+1ms 전으로 조작
      const processedEvents: Map<string, number> = (service as any).processedEvents;
      processedEvents.set('Ev-005', Date.now() - ttl - 1);

      // cleanup이 호출되어 만료 항목이 삭제되므로 중복이 아님
      expect(service.isDuplicate('Ev-005')).toBe(false);
    });
  });
});
