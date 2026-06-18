import { Test, TestingModule } from '@nestjs/testing';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { SlackMessageHandlerService } from './slack-message-handler.service';
import { SlackAppService } from './slack-app.service';
import { AgentIntegrationService } from './agent-integration.service';
import { ConversationMemoryService } from './conversation-memory.service';
import { EventDedupService } from './event-dedup.service';
import { SlackAppEventPayloadDto } from './dto';

describe('SlackMessageHandlerService', () => {
  let service: SlackMessageHandlerService;
  let slackAppService: jest.Mocked<SlackAppService>;
  let agentIntegrationService: jest.Mocked<AgentIntegrationService>;
  let conversationMemoryService: jest.Mocked<ConversationMemoryService>;
  let eventDedupService: jest.Mocked<EventDedupService>;

  const mockLogger = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SlackMessageHandlerService,
        {
          provide: SlackAppService,
          useValue: {
            sendMessage: jest.fn().mockResolvedValue('1234567890.000001'),
            updateMessage: jest.fn().mockResolvedValue(undefined),
          },
        },
        {
          provide: AgentIntegrationService,
          useValue: {
            run: jest.fn().mockResolvedValue({
              answer: '오늘 장애는 3건입니다.',
              toolExecutionLogs: [{ toolName: 'erp', input: {}, output: {}, executedAt: '' }],
              suggestedActions: ['장애 처리'],
            }),
          },
        },
        {
          provide: ConversationMemoryService,
          useValue: {
            getContext: jest.fn().mockReturnValue({ messages: [] }),
            addMessage: jest.fn(),
          },
        },
        {
          provide: EventDedupService,
          useValue: {
            isDuplicate: jest.fn().mockReturnValue(false),
          },
        },
        { provide: WINSTON_MODULE_NEST_PROVIDER, useValue: mockLogger },
      ],
    }).compile();

    service = module.get<SlackMessageHandlerService>(SlackMessageHandlerService);
    slackAppService = module.get(SlackAppService);
    agentIntegrationService = module.get(AgentIntegrationService);
    conversationMemoryService = module.get(ConversationMemoryService);
    eventDedupService = module.get(EventDedupService);
  });

  const buildPayload = (overrides: Partial<SlackAppEventPayloadDto> = {}): SlackAppEventPayloadDto =>
    ({
      type: 'event_callback',
      event_id: 'Ev-TEST-001',
      event: {
        type: 'message',
        user: 'U001',
        text: '오늘 장애 접수 알려줘',
        channel: 'D001',
        channel_type: 'im',
        ts: '1234567890.000000',
      },
      ...overrides,
    } as SlackAppEventPayloadDto);

  it('정상 메시지 처리 흐름을 수행한다', async () => {
    await service.handleMessage(buildPayload());

    expect(slackAppService.sendMessage).toHaveBeenCalledWith('D001', '요청을 처리 중입니다... ⏳');
    expect(agentIntegrationService.run).toHaveBeenCalled();
    expect(slackAppService.updateMessage).toHaveBeenCalled();
    expect(conversationMemoryService.addMessage).toHaveBeenCalledTimes(2);
  });

  it('봇 메시지는 무시한다', async () => {
    const payload = buildPayload();
    payload.event!.bot_id = 'B001';

    await service.handleMessage(payload);

    expect(agentIntegrationService.run).not.toHaveBeenCalled();
  });

  it('DM 이외의 채널은 무시한다', async () => {
    const payload = buildPayload();
    payload.event!.channel_type = 'channel';

    await service.handleMessage(payload);

    expect(agentIntegrationService.run).not.toHaveBeenCalled();
  });

  it('중복 이벤트는 무시한다', async () => {
    (eventDedupService.isDuplicate as jest.Mock).mockReturnValue(true);

    await service.handleMessage(buildPayload());

    expect(agentIntegrationService.run).not.toHaveBeenCalled();
  });

  it('Agent 오류 시 에러 메시지를 전송한다', async () => {
    (agentIntegrationService.run as jest.Mock).mockRejectedValue(new Error('Agent error'));

    await service.handleMessage(buildPayload());

    expect(slackAppService.updateMessage).toHaveBeenCalledWith(
      'D001',
      '1234567890.000001',
      expect.stringContaining('오류가 발생했습니다'),
    );
  });
});
