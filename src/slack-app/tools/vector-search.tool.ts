import { Injectable } from '@nestjs/common';
import { ToolInput, ToolOutput } from '../interfaces';
import { BaseTool } from './base.tool';

@Injectable()
export class VectorSearchTool extends BaseTool {
  readonly name = 'vector_search';
  readonly description = 'Weaviate 기반 FAQ/매뉴얼 벡터 검색';

  async execute(input: ToolInput): Promise<ToolOutput> {
    // Weaviate 연동 전 stub 구현
    const results = [
      {
        id: 'doc-001',
        title: `${input.query} 관련 매뉴얼`,
        content:
          '해당 항목에 대한 상세 내용은 관리자 매뉴얼 3장을 참고하거나, 시스템 관리자에게 문의하세요.',
        score: 0.85,
        source: 'manual',
      },
      {
        id: 'doc-002',
        title: `${input.query} FAQ`,
        content: '자주 묻는 질문에 대한 답변은 FAQ 문서에서 확인할 수 있습니다.',
        score: 0.72,
        source: 'faq',
      },
    ];

    return this.success(
      results,
      `"${input.query}"에 대한 유사 문서 ${results.length}건을 검색했습니다.\n\n${results.map((r) => `• [${r.score.toFixed(2)}] ${r.title}`).join('\n')}`,
    );
  }
}
