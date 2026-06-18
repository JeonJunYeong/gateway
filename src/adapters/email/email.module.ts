import { Module } from '@nestjs/common';
import { GatewayModule } from '../../gateway/gateway.module';
import { PublisherModule } from '../../publisher/publisher.module';
import { EmailController } from './email.controller';
import { EmailService } from './email.service';

@Module({
  imports: [GatewayModule, PublisherModule],
  controllers: [EmailController],
  providers: [EmailService],
})
export class EmailModule {}
