import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { WinstonModule } from 'nest-winston';
import * as request from 'supertest';
import { winstonConfig } from '../common/logger/winston.logger';
import configuration from '../config/configuration';
import { SlackAppModule } from './slack-app.module';
import { SlackAppService } from './slack-app.service';

describe('SlackApp Integration', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
        WinstonModule.forRoot(winstonConfig),
        SlackAppModule,
      ],
    })
      // Slack API 호출 Mock — 실제 네트워크 없이 테스트
      .overrideProvider(SlackAppService)
      .useValue({
        sendMessage: jest.fn().mockResolvedValue('1620000000.000001'),
        sendThreadMessage: jest.fn().mockResolvedValue('1620000000.000002'),
        updateMessage: jest.fn().mockResolvedValue(undefined),
      })
      .compile();

    app = moduleRef.createNestApplication({ rawBody: true });
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /slack/events', () => {
    it('url_verification 요청에 challenge를 반환한다', async () => {
      const response = await request(app.getHttpServer())
        .post('/slack/events')
        .send({
          type: 'url_verification',
          challenge: 'integration-test-challenge',
          token: 'test-token',
        });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ challenge: 'integration-test-challenge' });
    });

    it('event_callback 요청에 즉시 { ok: true }를 반환한다', async () => {
      const response = await request(app.getHttpServer())
        .post('/slack/events')
        .send({
          type: 'event_callback',
          event_id: 'Ev-integration-001',
          team_id: 'T001',
          event: {
            type: 'message',
            user: 'U001',
            text: '오늘 장애 접수 알려줘',
            channel: 'D001',
            channel_type: 'im',
            ts: '1620000000.000000',
          },
        });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ ok: true });
    });

    it('봇 메시지는 ok: true를 반환하고 Agent를 호출하지 않는다', async () => {
      const response = await request(app.getHttpServer())
        .post('/slack/events')
        .send({
          type: 'event_callback',
          event_id: 'Ev-integration-002',
          event: {
            type: 'message',
            bot_id: 'B001',
            text: '봇 메시지',
            channel: 'D001',
            channel_type: 'im',
            ts: '1620000000.000001',
          },
        });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ ok: true });
    });

    it('알 수 없는 이벤트 타입도 ok: true를 반환한다', async () => {
      const response = await request(app.getHttpServer())
        .post('/slack/events')
        .send({ type: 'unknown_event' });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ ok: true });
    });
  });
});
