import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class TeamsFromDto {
  @IsString()
  id: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  aadObjectId?: string;
}

export class TeamsConversationDto {
  @IsString()
  id: string;

  @IsOptional()
  @IsString()
  name?: string;
}

export class TeamsEventPayloadDto {
  @ApiProperty({ description: 'Activity type (예: message)' })
  @IsString()
  type: string;

  @ApiProperty({ description: 'Activity ID' })
  @IsString()
  id: string;

  @ApiPropertyOptional({ description: '메시지 텍스트' })
  @IsOptional()
  @IsString()
  text?: string;

  @ApiPropertyOptional({ description: '발신자 정보' })
  @IsOptional()
  from?: TeamsFromDto;

  @ApiPropertyOptional({ description: '채널/대화 정보' })
  @IsOptional()
  conversation?: TeamsConversationDto;

  @ApiPropertyOptional({ description: '서비스 URL' })
  @IsOptional()
  @IsString()
  serviceUrl?: string;

  @ApiPropertyOptional({ description: '채널 ID (teams)' })
  @IsOptional()
  @IsString()
  channelId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  channelData?: Record<string, unknown>;
}
