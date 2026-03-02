import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { AgentRole } from '@prisma/client';
import { AgentsService } from './agents.service';
import { MessagesService } from '../messages/messages.service';
import { ClaudeService, z } from '../claude/claude.service';
import type { AgentMcpServer } from '../claude/claude.service';
import { MessagesGateway } from '../messages/messages.gateway';
import { PrismaService } from '../prisma/prisma.service';

// eslint-disable-next-line @typescript-eslint/no-implied-eval
const esmImport = new Function('id', 'return import(id)') as <T>(id: string) => Promise<T>;

const ROLE_MENTION_MAP: Record<string, AgentRole> = {
  FRONTEND_ENGINEER: 'FRONTEND_ENGINEER',
  QA_ENGINEER: 'QA_ENGINEER',
  DEVOPS_ENGINEER: 'DEVOPS_ENGINEER',
  PRODUCT_MANAGER: 'PRODUCT_MANAGER',
};

@Injectable()
export class AgentOrchestratorService {
  private readonly logger = new Logger(AgentOrchestratorService.name);
  private readonly MAX_ROUNDS = 4;

  constructor(
    private readonly agentsService: AgentsService,
    @Inject(forwardRef(() => MessagesService))
    private readonly messagesService: MessagesService,
    private readonly claudeService: ClaudeService,
    @Inject(forwardRef(() => MessagesGateway))
    private readonly gateway: MessagesGateway,
    private readonly prisma: PrismaService,
  ) {}

  private async createProjectMcpServer(
    projectId: string,
    activeAgentName?: string,
    activeAgentRole?: string,
  ): Promise<{ server: AgentMcpServer; toolNames: string[] }> {
    const { tool, createSdkMcpServer } = await esmImport<typeof import('@anthropic-ai/claude-agent-sdk')>('@anthropic-ai/claude-agent-sdk');

    const createTaskTool = tool(
      'create_task',
      'Create a development task in the project backlog and assign it to a team member',
      {
        title: z.string().describe('Short descriptive task title'),
        description: z.string().describe('Detailed description of what needs to be done'),
        assignee: z
          .enum(['PRODUCT_MANAGER', 'FRONTEND_ENGINEER', 'QA_ENGINEER', 'DEVOPS_ENGINEER'])
          .describe('Which team member should work on this task'),
        priority: z.enum(['low', 'medium', 'high']).describe('Task priority level'),
      },
      async ({ title, description, assignee, priority }: {
        title: string;
        description: string;
        assignee: 'PRODUCT_MANAGER' | 'FRONTEND_ENGINEER' | 'QA_ENGINEER' | 'DEVOPS_ENGINEER';
        priority: 'low' | 'medium' | 'high';
      }) => {
        this.gateway.emitAgentEvent(projectId, {
          type: 'tool_call',
          agentName: activeAgentName,
          agentRole: activeAgentRole,
          tool: 'create_task',
          details: `Creating task: "${title}" → ${assignee}`,
        });

        const agent = await this.prisma.agent.findFirst({ where: { projectId, role: assignee } });
        const task = await this.prisma.task.create({
          data: {
            title,
            description,
            priority,
            status: 'todo',
            projectId,
            assigneeId: agent?.id ?? null,
          },
          include: { assignee: true },
        });

        this.gateway.emitTaskUpdate(projectId, {
          id: task.id,
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          assignee: task.assignee
            ? { id: task.assignee.id, name: task.assignee.name, role: task.assignee.role }
            : null,
          createdAt: task.createdAt,
        });

        this.gateway.emitAgentEvent(projectId, {
          type: 'task_created',
          agentName: activeAgentName,
          agentRole: activeAgentRole,
          details: `Task created: "${title}" (${priority} priority)`,
        });

        this.logger.log(`Created task: "${title}" (${task.id})`);
        return {
          content: [{ type: 'text' as const, text: `Task created — ID: ${task.id}, title: "${title}"` }],
        };
      },
    );

    const updateTaskTool = tool(
      'update_task_status',
      'Update the status of an existing task by its ID',
      {
        taskId: z.string().describe('The task ID to update (returned by create_task)'),
        status: z
          .enum(['todo', 'in_progress', 'review', 'done'])
          .describe('New status for the task'),
      },
      async ({ taskId, status }: { taskId: string; status: 'todo' | 'in_progress' | 'review' | 'done' }) => {
        this.gateway.emitAgentEvent(projectId, {
          type: 'tool_call',
          agentName: activeAgentName,
          agentRole: activeAgentRole,
          tool: 'update_task_status',
          details: `Updating task status → ${status}`,
        });

        try {
          const task = await this.prisma.task.update({
            where: { id: taskId },
            data: { status },
            include: { assignee: true },
          });

          this.gateway.emitTaskUpdate(projectId, {
            id: task.id,
            title: task.title,
            status: task.status,
            assignee: task.assignee
              ? { id: task.assignee.id, name: task.assignee.name, role: task.assignee.role }
              : null,
          });

          this.gateway.emitAgentEvent(projectId, {
            type: 'task_updated',
            agentName: activeAgentName,
            agentRole: activeAgentRole,
            details: `"${task.title}" → ${status}`,
          });

          return {
            content: [{ type: 'text' as const, text: `Task ${taskId} status updated to "${status}"` }],
          };
        } catch {
          return {
            content: [{ type: 'text' as const, text: `Error: Task ${taskId} not found` }],
          };
        }
      },
    );

    const server = createSdkMcpServer({ name: 'agentforge', tools: [createTaskTool, updateTaskTool] });
    return {
      server,
      toolNames: ['agentforge__create_task', 'agentforge__update_task_status'],
    };
  }

  async processUserGoal(projectId: string, goal: string, channelId: string): Promise<void> {
    this.logger.log(`Processing goal for project ${projectId}: ${goal.substring(0, 80)}`);

    // Emit user goal event so clients can display it immediately
    this.gateway.emitAgentEvent(projectId, {
      type: 'user_goal',
      details: goal,
    });

    const pmAgent = await this.agentsService.findByRole('PRODUCT_MANAGER', projectId);
    const contextInput = await this.buildContextInput(channelId, goal);

    // Run PM agent
    await this.agentsService.updateStatus(pmAgent.id, 'thinking');
    this.gateway.emitAgentThinking(projectId, pmAgent.id, true, pmAgent.name, pmAgent.role);
    this.gateway.emitAgentStatus(projectId, pmAgent.id, 'thinking');

    const { server: mcpServer, toolNames } = await this.createProjectMcpServer(
      projectId,
      pmAgent.name,
      pmAgent.role,
    );

    let pmResponse: string;
    try {
      pmResponse = await this.claudeService.runAgent({
        systemPrompt: pmAgent.systemPrompt,
        input: contextInput,
        mcpServer,
        allowedTools: toolNames,
      });
    } catch (err) {
      this.logger.error('PM agent failed', err);
      pmResponse = 'Unable to process request at this time.';
    } finally {
      await this.agentsService.updateStatus(pmAgent.id, 'idle');
      this.gateway.emitAgentThinking(projectId, pmAgent.id, false, pmAgent.name, pmAgent.role);
      this.gateway.emitAgentStatus(projectId, pmAgent.id, 'idle');
    }

    const pmMessage = await this.messagesService.create({
      content: pmResponse,
      type: 'text',
      senderId: pmAgent.id,
      channelId,
      metadata: JSON.stringify({ role: 'PRODUCT_MANAGER', round: 0 }),
    });

    this.gateway.emitAgentMessage(projectId, {
      id: pmMessage.id,
      content: pmMessage.content,
      sender: { id: pmAgent.id, name: pmAgent.name, role: pmAgent.role },
      channelId,
      createdAt: pmMessage.createdAt,
    });

    // Chain through @mentioned agents
    let pendingRoles = this.parseMentions(pmResponse);
    let currentInput = pmResponse;

    for (let round = 1; round <= this.MAX_ROUNDS && pendingRoles.length > 0; round++) {
      this.logger.log(`Round ${round}: processing ${pendingRoles.length} agent(s)`);
      const nextRoles: AgentRole[] = [];

      for (const role of pendingRoles) {
        let agent;
        try {
          agent = await this.agentsService.findByRole(role, projectId);
        } catch {
          this.logger.warn(`Agent ${role} not found, skipping`);
          continue;
        }

        const relevantInput = this.extractRelevantContent(currentInput, role);

        await this.agentsService.updateStatus(agent.id, 'thinking');
        this.gateway.emitAgentThinking(projectId, agent.id, true, agent.name, agent.role);
        this.gateway.emitAgentStatus(projectId, agent.id, 'thinking');

        const { server: agentMcpServer, toolNames: agentToolNames } = await this.createProjectMcpServer(
          projectId,
          agent.name,
          agent.role,
        );

        let agentResponse: string;
        try {
          agentResponse = await this.claudeService.runAgent({
            systemPrompt: agent.systemPrompt,
            input: relevantInput,
            mcpServer: agentMcpServer,
            allowedTools: agentToolNames,
          });
        } catch (err) {
          this.logger.error(`Agent ${role} failed`, err);
          agentResponse = `${role}: Unable to process request.`;
        } finally {
          await this.agentsService.updateStatus(agent.id, 'idle');
          this.gateway.emitAgentThinking(projectId, agent.id, false, agent.name, agent.role);
          this.gateway.emitAgentStatus(projectId, agent.id, 'idle');
        }

        const msg = await this.messagesService.create({
          content: agentResponse,
          type: 'text',
          senderId: agent.id,
          channelId,
          metadata: JSON.stringify({ role, round }),
        });

        this.gateway.emitAgentMessage(projectId, {
          id: msg.id,
          content: msg.content,
          sender: { id: agent.id, name: agent.name, role: agent.role },
          channelId,
          createdAt: msg.createdAt,
        });

        nextRoles.push(...this.parseMentions(agentResponse));
        currentInput = agentResponse;
      }

      pendingRoles = [...new Set(nextRoles)];
    }

    this.logger.log(`Finished processing goal for project ${projectId}`);
  }

  parseMentions(content: string): AgentRole[] {
    const mentions: AgentRole[] = [];
    const regex = /@(FRONTEND_ENGINEER|QA_ENGINEER|DEVOPS_ENGINEER|PRODUCT_MANAGER)/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(content)) !== null) {
      const role = ROLE_MENTION_MAP[match[1]];
      if (role && !mentions.includes(role)) {
        mentions.push(role);
      }
    }
    return mentions;
  }

  private async buildContextInput(channelId: string, goal: string): Promise<string> {
    const recent = await this.prisma.message.findMany({
      where: { channelId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { sender: true },
    });
    recent.reverse();

    if (recent.length === 0) return goal;

    const history = recent
      .map((m: { sender: { name: string }; content: string }) => `[${m.sender.name}]: ${m.content}`)
      .join('\n');
    return `Previous conversation:\n${history}\n\nNew request: ${goal}`;
  }

  private extractRelevantContent(content: string, role: AgentRole): string {
    const tag = `@${role}`;
    const lines = content.split('\n');
    const relevant: string[] = [];
    let capturing = false;

    for (const line of lines) {
      if (line.includes(tag)) capturing = true;
      if (capturing) {
        relevant.push(line);
        if (line.trim() === '' && relevant.length > 2) break;
      }
    }

    return relevant.length > 0 ? relevant.join('\n').trim() : content;
  }
}
