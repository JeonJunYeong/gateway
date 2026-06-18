import { Inject, Injectable, LoggerService } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { SOURCE } from '../../common/constants/source.constants';
import { EventNormalizerService } from '../../gateway/services/event-normalizer.service';
import { PublisherService } from '../../publisher/publisher.service';
import { EmailWebhookDto } from './dto/email-event.dto';
import { Attachment } from '../../gateway/interfaces/gateway-event.interface';

@Injectable()
export class EmailService {
  constructor(
    private readonly normalizer: EventNormalizerService,
    private readonly publisher: PublisherService,
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {}

  async handleEmail(payload: EmailWebhookDto): Promise<Record<string, unknown>> {
    const attachments: Attachment[] = (payload.attachments ?? []).map((a) => ({
      type: 'file',
      name: a.filename,
      mimeType: a.mimeType,
      url: a.url,
      size: a.size,
    }));

    const messageText = payload.subject
      ? `[${payload.subject}] ${payload.text}`
      : payload.text;

    const gatewayEvent = this.normalizer.normalize({
      source: SOURCE.EMAIL,
      userId: payload.from,
      userName: payload.fromName,
      channelId: payload.to,
      message: messageText,
      attachments: attachments.length > 0 ? attachments : undefined,
      metadata: {
        messageId: payload.messageId,
        subject: payload.subject,
        to: payload.to,
        hasHtml: !!payload.html,
      },
    });

    await this.publisher.publish(gatewayEvent);

    return { ok: true };
  }
}
