import { Module } from '@nestjs/common';
import { GatewayModule } from '../../gateway/gateway.module';
import { PublisherModule } from '../../publisher/publisher.module';
import { SlackController } from './slack.controller';
import { SlackService } from './slack.service';

@Module({
  imports: [GatewayModule, PublisherModule],
  controllers: [SlackController],
  providers: [SlackService],
})
export class SlackModule {}
