import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { WebClient } from '@slack/web-api';
import { SlackAppService } from './slack-app.service';

jest.mock('@slack/web-api');
const MockedWebClient = WebClient as jest.MockedClass<typeof WebClient>;

describe('SlackAppService', () => {
  let service: SlackAppService;
  let mockChatPostMessage: jest.Mock;
  let mockChatUpdate: jest.Mock;

  const mockLogger = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  };

  beforeEach(async () => {
    mockChatPostMessage = jest.fn().mockResolvedValue({ ok: true, ts: '1234567890.123456' });
    mockChatUpdate = jest.fn().mockResolvedValue({ ok: true });

    MockedWebClient.mockImplementation(
      () => ({ chat: { postMessage: mockChatPostMessage, update: mockChatUpdate } }) as any,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SlackAppService,
        { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue('xoxb-test-token') } },
        { provide: WINSTON_MODULE_NEST_PROVIDER, useValue: mockLogger },
      ],
    }).compile();

    service = module.get<SlackAppService>(SlackAppService);
    service.onModuleInit();
    jest.clearAllMocks();

    // clearAllMocks 이후 client 내부 mock 재주입
    (service as any).client.chat.postMessage = mockChatPostMessage;
    (service as any).client.chat.update = mockChatUpdate;
  });

  describe('sendMessage', () => {
    it('성공 시 메시지 ts를 반환한다', async () => {
      const ts = await service.sendMessage('D001', '테스트 메시지');

      expect(ts).toBe('1234567890.123456');
      expect(mockChatPostMessage).toHaveBeenCalledWith({
        channel: 'D001',
        text: '테스트 메시지',
      });
    });

    it('API 오류 시 undefined를 반환한다', async () => {
      mockChatPostMessage.mockRejectedValue(new Error('channel_not_found'));

      const ts = await service.sendMessage('INVALID', '테스트');

      expect(ts).toBeUndefined();
      expect(mockLogger.error).toHaveBeenCalled();
    });
  });

  describe('sendThreadMessage', () => {
    it('thread_ts를 포함하여 postMessage를 호출한다', async () => {
      await service.sendThreadMessage('D001', '1234567890.000000', '스레드 답글');

      expect(mockChatPostMessage).toHaveBeenCalledWith({
        channel: 'D001',
        text: '스레드 답글',
        thread_ts: '1234567890.000000',
      });
    });

    it('API 오류 시 undefined를 반환한다', async () => {
      mockChatPostMessage.mockRejectedValue(new Error('thread_error'));

      const ts = await service.sendThreadMessage('D001', '111.222', '테스트');

      expect(ts).toBeUndefined();
      expect(mockLogger.error).toHaveBeenCalled();
    });
  });

  describe('updateMessage', () => {
    it('chat.update를 올바른 인자로 호출한다', async () => {
      await service.updateMessage('D001', '1234567890.123456', '수정된 메시지');

      expect(mockChatUpdate).toHaveBeenCalledWith({
        channel: 'D001',
        ts: '1234567890.123456',
        text: '수정된 메시지',
      });
    });

    it('API 오류 시 에러를 로깅한다', async () => {
      mockChatUpdate.mockRejectedValue(new Error('update_error'));

      await service.updateMessage('D001', '111.222', '수정');

      expect(mockLogger.error).toHaveBeenCalled();
    });
  });
});
