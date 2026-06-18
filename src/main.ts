import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/http-exception.filter';
import { AuditLogInterceptor } from './common/interceptors/audit-log.interceptor';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
    bufferLogs: true,
  });

  const logger = app.get(WINSTON_MODULE_NEST_PROVIDER);
  app.useLogger(logger);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  app.useGlobalFilters(new GlobalExceptionFilter(logger));
  app.useGlobalInterceptors(new AuditLogInterceptor(logger));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Gateway API')
    .setDescription('Webhook Gateway - 외부 채널 이벤트를 AI Agent 플랫폼으로 전달')
    .setVersion('1.0.0')
    .addTag('Health', '서비스 상태 확인')
    .addTag('Webhooks - Slack', 'Slack 이벤트 수신')
    .addTag('Webhooks - Teams', 'Microsoft Teams 이벤트 수신')
    .addTag('Webhooks - Telegram', 'Telegram Bot 이벤트 수신')
    .addTag('Webhooks - Discord', 'Discord Bot 이벤트 수신')
    .addTag('Webhooks - Email', 'Email Webhook 이벤트 수신')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('port') ?? 3000;

  await app.listen(port);
  logger.log(`🚀 Gateway is running on http://localhost:${port}`, 'Bootstrap');
  logger.log(`📚 Swagger docs: http://localhost:${port}/api/docs`, 'Bootstrap');
}

bootstrap();
