import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class TelegramUserDto {
  @IsNumber()
  id: number;

  @IsOptional()
  @IsString()
  first_name?: string;

  @IsOptional()
  @IsString()
  last_name?: string;

  @IsOptional()
  @IsString()
  username?: string;
}

export class TelegramChatDto {
  @IsNumber()
  id: number;

  @IsString()
  type: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  username?: string;
}

export class TelegramMessageDto {
  @IsNumber()
  message_id: number;

  @IsOptional()
  from?: TelegramUserDto;

  @IsOptional()
  chat?: TelegramChatDto;

  @IsOptional()
  @IsString()
  text?: string;

  @IsNumber()
  date: number;
}

export class TelegramUpdateDto {
  @ApiPropertyOptional({ description: 'Telegram Update ID' })
  @IsNumber()
  update_id: number;

  @ApiPropertyOptional({ description: '수신된 메시지' })
  @IsOptional()
  message?: TelegramMessageDto;

  @ApiPropertyOptional({ description: '수정된 메시지' })
  @IsOptional()
  edited_message?: TelegramMessageDto;
}
