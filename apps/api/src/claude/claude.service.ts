import { Injectable, Logger } from '@nestjs/common';
import { z } from 'zod';

export { z };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AgentMcpServer = any;

// TypeScript compiles `await import()` to `require()` in CommonJS mode,
// which breaks ESM-only packages. This helper preserves a real dynamic import.
// eslint-disable-next-line @typescript-eslint/no-implied-eval
const esmImport = new Function('id', 'return import(id)') as <T>(id: string) => Promise<T>;

@Injectable()
export class ClaudeService {
  private readonly logger = new Logger(ClaudeService.name);

  async runAgent(params: {
    systemPrompt: string;
    input: string;
    mcpServer?: AgentMcpServer;
    allowedTools?: string[];
  }): Promise<string> {
    this.logger.debug(`Running agent, input length: ${params.input.length}`);

    const { query } = await esmImport<typeof import('@anthropic-ai/claude-agent-sdk')>('@anthropic-ai/claude-agent-sdk');

    for await (const message of query({
      prompt: params.input,
      options: {
        model: 'claude-haiku-4-5-20251001',
        systemPrompt: params.systemPrompt,
        allowedTools: params.allowedTools?.length ? params.allowedTools : [],
        ...(params.mcpServer && { mcpServers: { agentforge: params.mcpServer } }),
        maxTurns: 10,
        permissionMode: 'bypassPermissions',
        allowDangerouslySkipPermissions: true,
      },
    })) {
      if ('result' in message) {
        return message.result;
      }
    }

    return '';
  }
}
