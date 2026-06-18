import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { EmailWebhookDto } from './dto/email-event.dto';
import { EmailService } from './email.service';

@ApiTags('Webhooks - Email')
@Controller('webhooks/email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post()
  @ApiOperation({ summary: 'Email Webhook 이벤트 수신' })
  async handleEmail(@Body() payload: EmailWebhookDto): Promise<Record<string, unknown>> {
    return this.emailService.handleEmail(payload);
  }
}
