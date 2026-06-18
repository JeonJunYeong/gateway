import { Body, Controller, Post, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { DiscordInteractionDto } from './dto/discord-event.dto';
import { DiscordService } from './discord.service';

@ApiTags('Webhooks - Discord')
@Controller('webhooks/discord')
export class DiscordController {
  constructor(private readonly discordService: DiscordService) {}

  @Post()
  @ApiOperation({ summary: 'Discord Interaction 이벤트 수신' })
  async handleDiscordInteraction(
    @Req() req: Request,
    @Body() interaction: DiscordInteractionDto,
  ): Promise<Record<string, unknown>> {
    this.discordService.validateSignature(req as any);
    return this.discordService.handleInteraction(interaction);
  }
}
