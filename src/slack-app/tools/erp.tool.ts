import { Injectable } from '@nestjs/common';
import { ToolInput, ToolOutput } from '../interfaces';
import { BaseTool } from './base.tool';

@Injectable()
export class ErpTool extends BaseTool {
  readonly name = 'erp';
  readonly description = '고객 정보 조회, 장애 접수 조회, 계약 정보 조회';

  async execute(input: ToolInput): Promise<ToolOutput> {
    const query = input.query.toLowerCase();

    if (query.includes('장애')) {
      const incidents = [
        {
          id: 'INC-001',
          customer: '고객A',
          title: 'ERP 접속 불가',
          priority: 'High',
          status: '접수',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'INC-002',
          customer: '고객B',
          title: '서버 응답 지연',
          priority: 'Medium',
          status: '처리 중',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'INC-003',
          customer: '고객C',
          title: '데이터 동기화 오류',
          priority: 'Low',
          status: '접수',
          createdAt: new Date().toISOString(),
        },
      ];

      const referenceIndex = input.params?.referenceIndex as number | undefined;
      if (referenceIndex !== undefined && incidents[referenceIndex]) {
        const inc = incidents[referenceIndex];
        return this.success(
          inc,
          `*[${inc.id}] ${inc.customer} - ${inc.title}*\n우선순위: ${inc.priority} | 상태: ${inc.status}\n\n장애 내용을 확인했습니다. 처리를 진행할까요?`,
        );
      }

      const summary = incidents
        .map((i, idx) => `${idx + 1}. [${i.priority}] ${i.customer} - ${i.title} (${i.status})`)
        .join('\n');

      return this.success(
        incidents,
        `오늘 접수된 장애는 *${incidents.length}건*입니다.\n\n${summary}`,
      );
    }

    if (query.includes('처리')) {
      return this.success(
        { status: 'processing', updatedAt: new Date().toISOString() },
        '장애 처리를 시작합니다. 담당자에게 알림을 발송했습니다.',
      );
    }

    if (query.includes('계약')) {
      const contracts = [
        {
          id: 'CON-001',
          customer: '고객A',
          product: 'ERP 솔루션 Pro',
          startDate: '2025-01-01',
          expiresAt: '2026-12-31',
          status: '활성',
        },
      ];
      const summary = contracts
        .map((c) => `• ${c.customer}: ${c.product} (${c.startDate} ~ ${c.expiresAt}) [${c.status}]`)
        .join('\n');
      return this.success(contracts, `계약 정보 ${contracts.length}건\n\n${summary}`);
    }

    if (query.includes('고객')) {
      const customers = [
        { id: 'CUST-001', name: '(주)ACOMPANY', contact: 'contact@acompany.com', tier: 'VIP' },
        { id: 'CUST-002', name: '(주)BCOMPANY', contact: 'contact@bcompany.com', tier: 'Standard' },
      ];
      const summary = customers.map((c) => `• ${c.name} [${c.tier}]`).join('\n');
      return this.success(customers, `고객 정보 ${customers.length}건\n\n${summary}`);
    }

    return this.success([], 'ERP 조회 결과가 없습니다.');
  }
}
