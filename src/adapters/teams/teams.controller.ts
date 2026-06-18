import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { TeamsEventPayloadDto } from './dto/teams-event.dto';
import { TeamsService } from './teams.service';

@ApiTags('Webhooks - Teams')
@Controller('webhooks/teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Post()
  @ApiOperation({ summary: 'Microsoft Teams 이벤트 수신' })
  async handleTeamsEvent(
    @Body() payload: TeamsEventPayloadDto,
  ): Promise<Record<string, unknown>> {
    return this.teamsService.handleEvent(payload);
  }
}
