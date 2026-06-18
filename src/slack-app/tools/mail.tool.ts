import { Injectable } from '@nestjs/common';
import { ToolInput, ToolOutput } from '../interfaces';
import { BaseTool } from './base.tool';

@Injectable()
export class MailTool extends BaseTool {
  readonly name = 'mail';
  readonly description = '메일 조회, 검색, 요약 및 답변 초안 생성';

  async execute(input: ToolInput): Promise<ToolOutput> {
    const query = input.query.toLowerCase();

    if (query.includes('요약')) {
      return this.success(
        { summary: '선택한 메일의 요약 기능은 연동 후 사용 가능합니다.' },
        '메일 요약 기능은 현재 준비 중입니다.',
      );
    }

    if (query.includes('검색') || query.includes('찾')) {
      return this.success(
        { results: [], total: 0 },
        `"${input.query}" 검색 결과가 없습니다.`,
      );
    }

    if (query.includes('초안') || query.includes('답변')) {
      return this.success(
        { draft: '안녕하세요. 문의하신 내용을 확인하고 빠르게 답변드리겠습니다.' },
        '답변 초안을 생성했습니다.',
      );
    }

    // 최근 메일 조회 (stub)
    const mails = [
      {
        id: 'mail-001',
        from: 'customer-a@example.com',
        subject: '[문의] 서비스 이용 방법',
        receivedAt: new Date().toISOString(),
        preview: '안녕하세요, 서비스 이용 방법에 대해 문의드립니다.',
      },
      {
        id: 'mail-002',
        from: 'customer-b@example.com',
        subject: '[장애] ERP 접속 오류',
        receivedAt: new Date().toISOString(),
        preview: 'ERP 시스템 접속 시 오류가 발생합니다.',
      },
    ];

    return this.success(mails, `최근 메일 ${mails.length}건을 조회했습니다.`);
  }
}
