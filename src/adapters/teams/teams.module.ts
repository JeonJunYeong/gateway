import { Module } from '@nestjs/common';
import { GatewayModule } from '../../gateway/gateway.module';
import { PublisherModule } from '../../publisher/publisher.module';
import { TeamsController } from './teams.controller';
import { TeamsService } from './teams.service';

@Module({
  imports: [GatewayModule, PublisherModule],
  controllers: [TeamsController],
  providers: [TeamsService],
})
export class TeamsModule {}
