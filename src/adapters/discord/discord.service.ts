import { Inject, Injectable, LoggerService, RawBodyRequest } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import * as crypto from 'crypto';
import { SOURCE } from '../../common/constants/source.constants';
import { SignatureValidationException, InvalidPayloadException } from '../../common/exceptions';
import { EventNormalizerService } from '../../gateway/services/event-normalizer.service';
import { PublisherService } from '../../publisher/publisher.service';
import { DiscordInteractionDto } from './dto/discord-event.dto';

const DISCORD_INTERACTION_TYPE = {
  PING: 1,
  APPLICATION_COMMAND: 2,
  MESSAGE_COMPONENT: 3,
} as const;

@Injectable()
export class DiscordService {
  constructor(
    private readonly configService: ConfigService,
    private readonly normalizer: EventNormalizerService,
    private readonly publisher: PublisherService,
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {}

  validateSignature(req: RawBodyRequest<Request>): void {
    const publicKey = this.configService.get<string>('discord.publicKey');
    if (!publicKey) return;

    const signature = req.headers['x-signature-ed25519'] as string;
    const timestamp = req.headers['x-signature-timestamp'] as string;

    if (!signature || !timestamp) {
      throw new SignatureValidationException(SOURCE.DISCORD);
    }

    const rawBody = req.rawBody?.toString() ?? '';
    const message = Buffer.from(timestamp + rawBody);

    const isValid = crypto.verify(
      null,
      message,
      Buffer.from(publicKey, 'hex'),
      Buffer.from(signature, 'hex'),
    );

    if (!isValid) {
      throw new SignatureValidationException(SOURCE.DISCORD);
    }
  }

  async handleInteraction(interaction: DiscordInteractionDto): Promise<Record<string, unknown>> {
    if (interaction.type === DISCORD_INTERACTION_TYPE.PING) {
      return { type: 1 };
    }

    if (interaction.type !== DISCORD_INTERACTION_TYPE.APPLICATION_COMMAND) {
      this.logger.log('Skipping non-command Discord interaction', { type: interaction.type });
      return { type: 4, data: { content: 'OK' } };
    }

    if (!interaction.user?.id) {
      throw new InvalidPayloadException('Missing user in Discord interaction');
    }

    const commandName = interaction.data?.name ?? 'unknown';
    const options = interaction.data?.options ?? [];
    const messageText = options.map((o) => `${o.name}: ${o.value}`).join(', ') || commandName;

    const gatewayEvent = this.normalizer.normalize({
      source: SOURCE.DISCORD,
      userId: interaction.user.id,
      userName: interaction.user.global_name ?? interaction.user.username,
      channelId: interaction.channel_id,
      message: messageText,
      metadata: {
        interactionId: interaction.id,
        guildId: interaction.guild_id,
        commandName,
        options,
      },
    });

    await this.publisher.publish(gatewayEvent);

    return { type: 4, data: { content: '요청이 접수되었습니다.' } };
  }
}
