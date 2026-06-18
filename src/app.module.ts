import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { WinstonModule } from 'nest-winston';
import configuration from './config/configuration';
import { winstonConfig } from './common/logger/winston.logger';
import { DiscordModule } from './adapters/discord/discord.module';
import { EmailModule } from './adapters/email/email.module';
import { SlackModule } from './adapters/slack/slack.module';
import { TeamsModule } from './adapters/teams/teams.module';
import { TelegramModule } from './adapters/telegram/telegram.module';
import { GatewayModule } from './gateway/gateway.module';
import { HealthModule } from './health/health.module';
import { PublisherModule } from './publisher/publisher.module';
import { SlackAppModule } from './slack-app/slack-app.module';
import { SlackNotifyModule } from './test/slack-notify/slack-notify.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    WinstonModule.forRoot(winstonConfig),
    EventEmitterModule.forRoot({
      wildcard: true,
      delimiter: '.',
    }),
    GatewayModule,
    PublisherModule,
    HealthModule,
    SlackModule,
    TeamsModule,
    TelegramModule,
    DiscordModule,
    EmailModule,
    SlackNotifyModule,
    SlackAppModule,
  ],
})
export class AppModule {}
