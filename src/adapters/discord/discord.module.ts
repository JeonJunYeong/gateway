import { Module } from '@nestjs/common';
import { GatewayModule } from '../../gateway/gateway.module';
import { PublisherModule } from '../../publisher/publisher.module';
import { DiscordController } from './discord.controller';
import { DiscordService } from './discord.service';

@Module({
  imports: [GatewayModule, PublisherModule],
  controllers: [DiscordController],
  providers: [DiscordService],
})
export class DiscordModule {}
