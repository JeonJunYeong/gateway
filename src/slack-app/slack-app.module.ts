import { Module } from '@nestjs/common';
import { AgentIntegrationService } from './agent-integration.service';
import { ConversationMemoryService } from './conversation-memory.service';
import { EventDedupService } from './event-dedup.service';
import { SlackAppController } from './slack-app.controller';
import { SlackAppService } from './slack-app.service';
import { SlackMessageHandlerService } from './slack-message-handler.service';
import { ErpTool } from './tools/erp.tool';
import { MailTool } from './tools/mail.tool';
import { Neo4jTool } from './tools/neo4j.tool';
import { ServerTool } from './tools/server.tool';
import { VectorSearchTool } from './tools/vector-search.tool';

@Module({
  controllers: [SlackAppController],
  providers: [
    // Slack API 클라이언트
    SlackAppService,
    // 핵심 메시지 처리
    SlackMessageHandlerService,
    // Agent 레이어
    AgentIntegrationService,
    // 상태 관리
    ConversationMemoryService,
    EventDedupService,
    // Tools
    MailTool,
    Neo4jTool,
    VectorSearchTool,
    ServerTool,
    ErpTool,
  ],
})
export class SlackAppModule {}
