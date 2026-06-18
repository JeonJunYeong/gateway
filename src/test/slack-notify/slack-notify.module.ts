import { Module } from '@nestjs/common';
import { SlackNotifyController } from './slack-notify.controller';
import { SlackNotifyService } from './slack-notify.service';

@Module({
  controllers: [SlackNotifyController],
  providers: [SlackNotifyService],
})
export class SlackNotifyModule {}
