import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class DiscordUserDto {
  @IsString()
  id: string;

  @IsString()
  username: string;

  @IsOptional()
  @IsString()
  global_name?: string;
}

export class DiscordInteractionDataDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  options?: Array<{ name: string; value: unknown }>;
}

export class DiscordInteractionDto {
  @ApiProperty({ description: 'Interaction ID' })
  @IsString()
  id: string;

  @ApiProperty({ description: 'Interaction type (1: PING, 2: APPLICATION_COMMAND, 3: MESSAGE_COMPONENT)' })
  @IsNumber()
  type: number;

  @ApiPropertyOptional({ description: '발신 사용자' })
  @IsOptional()
  user?: DiscordUserDto;

  @ApiPropertyOptional({ description: '채널 ID' })
  @IsOptional()
  @IsString()
  channel_id?: string;

  @ApiPropertyOptional({ description: '서버(Guild) ID' })
  @IsOptional()
  @IsString()
  guild_id?: string;

  @ApiPropertyOptional({ description: 'Interaction 데이터' })
  @IsOptional()
  data?: DiscordInteractionDataDto;

  @ApiPropertyOptional({ description: 'Discord 앱 ID' })
  @IsOptional()
  @IsString()
  application_id?: string;

  @ApiPropertyOptional({ description: 'Interaction 토큰' })
  @IsOptional()
  @IsString()
  token?: string;
}
