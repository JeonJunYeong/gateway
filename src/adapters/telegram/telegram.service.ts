import { Inject, Injectable, LoggerService } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { SOURCE } from '../../common/constants/source.constants';
import { EventNormalizerService } from '../../gateway/services/event-normalizer.service';
import { PublisherService } from '../../publisher/publisher.service';
import { TelegramUpdateDto, TelegramMessageDto } from './dto/telegram-event.dto';

@Injectable()
export class TelegramService {
  constructor(
    private readonly normalizer: EventNormalizerService,
    private readonly publisher: PublisherService,
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {}

  async handleUpdate(update: TelegramUpdateDto): Promise<Record<string, unknown>> {
    const message: TelegramMessageDto | undefined = update.message ?? update.edited_message;

    if (!message || !message.text || !message.from) {
      this.logger.log('Skipping Telegram update without text or sender', {
        updateId: update.update_id,
      });
      return { ok: true };
    }

    const userName = [message.from.first_name, message.from.last_name]
      .filter(Boolean)
      .join(' ') || message.from.username;

    const gatewayEvent = this.normalizer.normalize({
      source: SOURCE.TELEGRAM,
      userId: String(message.from.id),
      userName,
      channelId: String(message.chat?.id),
      channelName: message.chat?.title ?? message.chat?.username,
      message: message.text,
      metadata: {
        updateId: update.update_id,
        messageId: message.message_id,
        chatType: message.chat?.type,
        date: message.date,
      },
    });

    await this.publisher.publish(gatewayEvent);

    return { ok: true };
  }
}
