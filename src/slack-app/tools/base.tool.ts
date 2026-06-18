import { ITool, ToolInput, ToolOutput } from '../interfaces';

export abstract class BaseTool implements ITool {
  abstract readonly name: string;
  abstract readonly description: string;

  abstract execute(input: ToolInput): Promise<ToolOutput>;

  protected success(data: unknown, summary: string): ToolOutput {
    return { success: true, data, summary };
  }

  protected failure(error: string): ToolOutput {
    return { success: false, data: null, summary: error };
  }
}
