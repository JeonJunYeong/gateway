import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';

export class SlackMessageEventDto {
  @IsString()
  type: string;

  @IsOptional()
  @IsString()
  user?: string;

  @IsOptional()
  @IsString()
  text?: string;

  @IsOptional()
  @IsString()
  channel?: string;

  @IsOptional()
  @IsString()
  channel_type?: string;

  @IsOptional()
  @IsString()
  ts?: string;

  @IsOptional()
  @IsString()
  thread_ts?: string;

  @IsOptional()
  @IsString()
  bot_id?: string;

  @IsOptional()
  @IsString()
  subtype?: string;

  @IsOptional()
  @IsString()
  client_msg_id?: string;
}

export class SlackAppEventPayloadDto {
  @ApiProperty({ description: '이벤트 타입 (url_verification | event_callback)' })
  @IsString()
  type: string;

  @ApiPropertyOptional({ description: 'URL Verification 챌린지 토큰' })
  @IsOptional()
  @IsString()
  challenge?: string;

  @ApiPropertyOptional({ description: '팀 ID' })
  @IsOptional()
  @IsString()
  team_id?: string;

  @ApiPropertyOptional({ description: '앱 ID' })
  @IsOptional()
  @IsString()
  api_app_id?: string;

  @ApiPropertyOptional({ description: '이벤트 고유 ID (중복 방지용)' })
  @IsOptional()
  @IsString()
  event_id?: string;

  @ApiPropertyOptional({ description: '이벤트 발생 시각 (Unix timestamp)' })
  @IsOptional()
  @IsNumber()
  event_time?: number;

  @ApiPropertyOptional({ description: '이벤트 페이로드 (message.im 등)' })
  @IsOptional()
  @ValidateNested()
  @Type(() => SlackMessageEventDto)
  event?: SlackMessageEventDto;
}
