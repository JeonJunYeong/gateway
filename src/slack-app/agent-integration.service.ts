import { Inject, Injectable, LoggerService } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { AgentInput, AgentOutput, IAgentService, ITool, ToolExecutionLog } from './interfaces';
import { ErpTool } from './tools/erp.tool';
import { MailTool } from './tools/mail.tool';
import { Neo4jTool } from './tools/neo4j.tool';
import { ServerTool } from './tools/server.tool';
import { VectorSearchTool } from './tools/vector-search.tool';

/**
 * LangGraph Agent 연동 레이어.
 *
 * 현재는 키워드 기반 Tool 라우팅으로 구현되어 있으며,
 * 향후 실제 LangGraph Agent로 교체 시 이 클래스만 수정하면 된다.
 * IAgentService 인터페이스를 구현하므로 외부 의존성 변경 없이 교체 가능하다.
 */
@Injectable()
export class AgentIntegrationService implements IAgentService {
  private readonly routingRules: Array<{ keywords: string[]; tool: ITool }>;

  constructor(
    private readonly mailTool: MailTool,
    private readonly neo4jTool: Neo4jTool,
    private readonly vectorSearchTool: VectorSearchTool,
    private readonly serverTool: ServerTool,
    private readonly erpTool: ErpTool,
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {
    this.routingRules = [
      {
        keywords: ['메일', '이메일', 'mail', '문의', '받은편지', '첨부'],
        tool: this.mailTool,
      },
      {
        keywords: ['서버', 'server', '재부팅', 'reboot', 'cpu', 'memory', '서비스 상태'],
        tool: this.serverTool,
      },
      {
        keywords: ['장애', '접수', '계약', '고객', 'erp', '처리'],
        tool: this.erpTool,
      },
      {
        keywords: ['매뉴얼', 'faq', '문서', '검색', '오류', '방법', '찾아줘'],
        tool: this.vectorSearchTool,
      },
      {
        keywords: ['관계', '노드', '그래프', 'neo4j', 'cypher', '스키마'],
        tool: this.neo4jTool,
      },
    ];
  }

  async run(input: AgentInput): Promise<AgentOutput> {
    this.logger.log(
      { userId: input.userId, channelId: input.channelId, message: input.message },
      'AgentIntegrationService.run',
    );

    const tool = this.selectTool(input.message);
    const toolExecutionLogs: ToolExecutionLog[] = [];

    if (!tool) {
      return {
        answer:
          '죄송합니다. 요청하신 내용을 처리할 수 있는 기능을 찾지 못했습니다.\n\n지원 기능을 확인해보세요:\n• *메일 조회* — "오늘 메일 보여줘"\n• *서버 상태* — "운영 서버 상태 알려줘"\n• *장애 접수* — "오늘 장애 접수 알려줘"\n• *매뉴얼 검색* — "NeoRS 오류 매뉴얼 찾아줘"\n• *그래프 조회* — "Employee와 Department 관계 보여줘"',
        toolExecutionLogs: [],
        suggestedActions: ['메일 조회', '서버 상태 확인', '장애 접수 조회'],
      };
    }

    const toolInput = {
      query: input.message,
      params: this.extractContextParams(input.message, input.conversationHistory),
    };

    const executedAt = new Date().toISOString();

    this.logger.log(
      { toolName: tool.name, query: toolInput.query },
      'AgentIntegrationService tool executing',
    );

    const output = await tool.execute(toolInput);

    toolExecutionLogs.push({
      toolName: tool.name,
      input: toolInput,
      output,
      executedAt,
    });

    this.logger.log(
      { toolName: tool.name, success: output.success },
      'AgentIntegrationService tool executed',
    );

    return {
      answer: output.summary,
      toolExecutionLogs,
      suggestedActions: output.success ? this.suggestFollowUps(tool.name) : [],
    };
  }

  private selectTool(message: string): ITool | null {
    const lower = message.toLowerCase();

    for (const rule of this.routingRules) {
      if (rule.keywords.some((kw) => lower.includes(kw))) {
        return rule.tool;
      }
    }

    return null;
  }

  /**
   * 이전 대화 기록과 현재 메시지에서 컨텍스트 파라미터를 추출한다.
   * "1번 처리해줘" 같은 인덱스 참조를 이전 대화 기록과 연결한다.
   */
  private extractContextParams(
    message: string,
    history: AgentInput['conversationHistory'],
  ): Record<string, unknown> {
    const params: Record<string, unknown> = {};

    // "N번" 패턴 → 이전 응답의 N번째 항목 참조
    const indexMatch = message.match(/(\d+)번/);
    if (indexMatch) {
      params.referenceIndex = parseInt(indexMatch[1], 10) - 1;
    }

    // 서버 ID 직접 언급
    const serverMatch = message.match(/srv-\d+/i);
    if (serverMatch) {
      params.serverId = serverMatch[0];
    }

    // 이전 대화에서 노드 레이블 추출 (Neo4j 관계 조회 시 활용)
    if (history.length > 0) {
      const lastAssistantMsg = [...history].reverse().find((m) => m.role === 'assistant');
      if (lastAssistantMsg?.content.includes('Employee')) {
        params.nodeA = 'Employee';
      }
    }

    return params;
  }

  private suggestFollowUps(toolName: string): string[] {
    const followUps: Record<string, string[]> = {
      mail: ['메일 요약', '답변 초안 생성', '첨부파일 확인'],
      server: ['서버 재부팅', '서비스 상태 확인'],
      erp: ['장애 처리', '고객 정보 조회', '계약 확인'],
      vector_search: ['관련 매뉴얼 더 보기', '직접 질문하기'],
      neo4j: ['관계 상세 조회', 'Cypher 쿼리 실행'],
    };

    return followUps[toolName] ?? [];
  }
}
