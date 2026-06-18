import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { AttachmentDto } from './attachment.dto';

export class GatewayEventDto {
  @ApiProperty({ example: 'uuid-v4' })
  @IsString()
  eventId: string;

  @ApiProperty({ example: 'slack' })
  @IsString()
  source: string;

  @ApiProperty({ example: 'U12345' })
  @IsString()
  userId: string;

  @ApiPropertyOptional({ example: 'John Doe' })
  @IsOptional()
  @IsString()
  userName?: string;

  @ApiPropertyOptional({ example: 'C12345' })
  @IsOptional()
  @IsString()
  channelId?: string;

  @ApiPropertyOptional({ example: 'general' })
  @IsOptional()
  @IsString()
  channelName?: string;

  @ApiProperty({ example: 'ERP 서버 재부팅 요청' })
  @IsString()
  message: string;

  @ApiPropertyOptional({ type: [AttachmentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];

  @ApiPropertyOptional()
  @IsOptional()
  metadata?: Record<string, unknown>;

  @ApiProperty({ example: '2026-01-01T00:00:00.000Z' })
  @IsString()
  receivedAt: string;
}
