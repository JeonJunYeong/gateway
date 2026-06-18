import { Test, TestingModule } from '@nestjs/testing';
import { SlackAppController } from './slack-app.controller';
import { SlackMessageHandlerService } from './slack-message-handler.service';

describe('SlackAppController', () => {
  let controller: SlackAppController;
  let messageHandlerService: jest.Mocked<SlackMessageHandlerService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SlackAppController],
      providers: [
        {
          provide: SlackMessageHandlerService,
          useValue: { handleMessage: jest.fn().mockResolvedValue(undefined) },
        },
      ],
    }).compile();

    controller = module.get<SlackAppController>(SlackAppController);
    messageHandlerService = module.get(SlackMessageHandlerService);
  });

  describe('handle', () => {
    it('url_verification 요청에 challenge를 반환한다', async () => {
      const result = await controller.handle({
        type: 'url_verification',
        challenge: 'test-challenge-token',
      } as any);

      expect(result).toEqual({ challenge: 'test-challenge-token' });
    });

    it('event_callback 요청에 { ok: true }를 즉시 반환한다', async () => {
      const result = await controller.handle({
        type: 'event_callback',
        event_id: 'Ev-001',
        event: {
          type: 'message',
          user: 'U001',
          text: '안녕',
          channel: 'D001',
          channel_type: 'im',
          ts: '111.222',
        },
      } as any);

      expect(result).toEqual({ ok: true });
    });

    it('event_callback 처리 시 handleMessage를 비동기 호출한다', async () => {
      await controller.handle({
        type: 'event_callback',
        event_id: 'Ev-002',
        event: {
          type: 'message',
          user: 'U001',
          text: '테스트',
          channel: 'D001',
          channel_type: 'im',
          ts: '111.333',
        },
      } as any);

      // 비동기 처리 대기
      await new Promise((resolve) => setImmediate(resolve));

      expect(messageHandlerService.handleMessage).toHaveBeenCalled();
    });

    it('알 수 없는 타입에도 { ok: true }를 반환한다', async () => {
      const result = await controller.handle({
        type: 'unknown_type',
      } as any);

      expect(result).toEqual({ ok: true });
    });
  });
});
