import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class SlackNotifyRequestDto {
  @ApiProperty({ description: '슬랙에 전송할 메시지 텍스트', example: '서버 배포가 완료되었습니다 🚀' })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiPropertyOptional({ description: '봇 표시 이름 (기본값: 웹후크 설정값)', example: 'Gateway Bot' })
  @IsOptional()
  @IsString()
  username?: string;

  @ApiPropertyOptional({ description: '아이콘 이모지 (기본값: 웹후크 설정값)', example: ':robot_face:' })
  @IsOptional()
  @IsString()
  icon_emoji?: string;

  @ApiPropertyOptional({ description: '발송할 채널 오버라이드 (기본값: 웹후크 설정값)', example: '#alerts' })
  @IsOptional()
  @IsString()
  channel?: string;
}
