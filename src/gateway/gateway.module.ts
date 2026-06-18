import { Module } from '@nestjs/common';
import { EventNormalizerService } from './services/event-normalizer.service';

@Module({
  providers: [EventNormalizerService],
  exports: [EventNormalizerService],
})
export class GatewayModule {}
