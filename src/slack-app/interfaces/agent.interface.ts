export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AgentInput {
  userId: string;
  channelId: string;
  message: string;
  conversationHistory: ConversationMessage[];
}

export interface ToolExecutionLog {
  toolName: string;
  input: Record<string, unknown>;
  output: unknown;
  executedAt: string;
}

export interface AgentOutput {
  answer: string;
  toolExecutionLogs: ToolExecutionLog[];
  suggestedActions?: string[];
}

export interface IAgentService {
  run(input: AgentInput): Promise<AgentOutput>;
}
