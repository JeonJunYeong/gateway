import { Module } from '@nestjs/common';
import { GatewayModule } from '../../gateway/gateway.module';
import { PublisherModule } from '../../publisher/publisher.module';
import { TelegramController } from './telegram.controller';
import { TelegramService } from './telegram.service';

@Module({
  imports: [GatewayModule, PublisherModule],
  controllers: [TelegramController],
  providers: [TelegramService],
})
export class TelegramModule {}
