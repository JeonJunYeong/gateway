import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class SlackEventPayloadDto {
  @ApiProperty({ description: 'Slack 이벤트 타입 (예: url_verification, event_callback)' })
  @IsString()
  type: string;

  @ApiPropertyOptional({ description: 'URL 검증 토큰' })
  @IsOptional()
  @IsString()
  challenge?: string;

  @ApiPropertyOptional({ description: 'Slack 팀 ID' })
  @IsOptional()
  @IsString()
  team_id?: string;

  @ApiPropertyOptional({ description: '이벤트 페이로드' })
  @IsOptional()
  event?: {
    type: string;
    user: string;
    text: string;
    channel: string;
    channel_type?: string;
    ts: string;
    [key: string]: unknown;
  };
}
