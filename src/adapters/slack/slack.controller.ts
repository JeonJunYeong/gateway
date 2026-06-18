import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SlackEventPayloadDto } from './dto/slack-event.dto';
import { SlackService } from './slack.service';

@ApiTags('Webhooks - Slack')
@Controller('webhooks/slack')
export class SlackController {
  constructor(private readonly slackService: SlackService) {}

  @Post()
  @ApiOperation({ summary: 'Slack Event API 수신' })
  async handleSlackEvent(
    @Body() payload: SlackEventPayloadDto,
  ): Promise<Record<string, unknown>> {
    return this.slackService.handleEvent(payload);
  }
}
