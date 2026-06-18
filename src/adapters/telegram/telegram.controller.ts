import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { TelegramUpdateDto } from './dto/telegram-event.dto';
import { TelegramService } from './telegram.service';

@ApiTags('Webhooks - Telegram')
@Controller('webhooks/telegram')
export class TelegramController {
  constructor(private readonly telegramService: TelegramService) {}

  @Post()
  @ApiOperation({ summary: 'Telegram Bot 이벤트 수신' })
  async handleTelegramUpdate(
    @Body() update: TelegramUpdateDto,
  ): Promise<Record<string, unknown>> {
    return this.telegramService.handleUpdate(update);
  }
}
