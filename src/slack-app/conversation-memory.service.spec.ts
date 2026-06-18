import { ConversationMemoryService } from './conversation-memory.service';

describe('ConversationMemoryService', () => {
  let service: ConversationMemoryService;

  beforeEach(() => {
    service = new ConversationMemoryService();
  });

  describe('getContext', () => {
    it('최초 조회 시 빈 메시지 목록의 컨텍스트를 반환한다', () => {
      const context = service.getContext('U001', 'D001');

      expect(context.userId).toBe('U001');
      expect(context.channelId).toBe('D001');
      expect(context.messages).toHaveLength(0);
      expect(context.conversationId).toBeDefined();
    });

    it('동일 userId/channelId 조합은 동일 컨텍스트를 반환한다', () => {
      const first = service.getContext('U001', 'D001');
      const second = service.getContext('U001', 'D001');

      expect(first.conversationId).toBe(second.conversationId);
    });

    it('다른 userId/channelId 조합은 다른 컨텍스트를 반환한다', () => {
      const a = service.getContext('U001', 'D001');
      const b = service.getContext('U002', 'D001');

      expect(a.conversationId).not.toBe(b.conversationId);
    });
  });

  describe('addMessage', () => {
    it('메시지를 추가하면 대화 이력에 반영된다', () => {
      service.addMessage('U001', 'D001', {
        role: 'user',
        content: '안녕하세요',
        timestamp: new Date().toISOString(),
      });

      const context = service.getContext('U001', 'D001');
      expect(context.messages).toHaveLength(1);
      expect(context.messages[0].content).toBe('안녕하세요');
    });

    it('MAX_HISTORY(20) 초과 시 오래된 메시지를 제거한다', () => {
      for (let i = 0; i < 25; i++) {
        service.addMessage('U001', 'D001', {
          role: 'user',
          content: `message-${i}`,
          timestamp: new Date().toISOString(),
        });
      }

      const context = service.getContext('U001', 'D001');
      expect(context.messages).toHaveLength(20);
      expect(context.messages[0].content).toBe('message-5');
    });
  });

  describe('clearContext', () => {
    it('컨텍스트 삭제 후 재조회 시 새 컨텍스트가 생성된다', () => {
      const before = service.getContext('U001', 'D001');
      service.clearContext('U001', 'D001');
      const after = service.getContext('U001', 'D001');

      expect(before.conversationId).not.toBe(after.conversationId);
    });
  });
});
