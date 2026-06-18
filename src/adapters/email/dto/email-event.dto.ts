import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class EmailAttachmentDto {
  @IsString()
  filename: string;

  @IsOptional()
  @IsString()
  mimeType?: string;

  @IsOptional()
  @IsString()
  url?: string;

  @IsOptional()
  size?: number;
}

export class EmailWebhookDto {
  @ApiProperty({ description: '발신자 이메일' })
  @IsString()
  from: string;

  @ApiPropertyOptional({ description: '발신자 이름' })
  @IsOptional()
  @IsString()
  fromName?: string;

  @ApiProperty({ description: '수신자 이메일' })
  @IsString()
  to: string;

  @ApiPropertyOptional({ description: '이메일 제목' })
  @IsOptional()
  @IsString()
  subject?: string;

  @ApiProperty({ description: '이메일 본문 (plain text)' })
  @IsString()
  text: string;

  @ApiPropertyOptional({ description: '이메일 HTML 본문' })
  @IsOptional()
  @IsString()
  html?: string;

  @ApiPropertyOptional({ description: '첨부 파일 목록' })
  @IsOptional()
  attachments?: EmailAttachmentDto[];

  @ApiPropertyOptional({ description: '메시지 ID' })
  @IsOptional()
  @IsString()
  messageId?: string;
}
