export interface ToolInput {
  query: string;
  params?: Record<string, unknown>;
}

export interface ToolOutput {
  success: boolean;
  data: unknown;
  summary: string;
}

export interface ITool {
  readonly name: string;
  readonly description: string;
  execute(input: ToolInput): Promise<ToolOutput>;
}
