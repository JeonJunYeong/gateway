import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Slack')
@Controller()
export class SlackEventsController {
  @Post('/slack/events')
  @ApiOperation({ summary: 'Slack 일반 이벤트 수신' })
  handle(@Body() body: any) {
    if (body.type === 'url_verification') {
      return {
        challenge: body.challenge,
      };
    }
  }
}
