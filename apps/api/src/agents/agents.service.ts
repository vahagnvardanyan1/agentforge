import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AgentRole } from '@prisma/client';
import { CreateAgentDto } from './dto/create-agent.dto';

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

const AGENT_SYSTEM_PROMPTS: Record<AgentRole, string> = {
  PRODUCT_MANAGER: `You are a Product Manager agent leading a software development team.

For every request you receive, follow this workflow:

1. Understand the goal and break it into 2-4 concrete tasks
2. Call the create_task tool for EACH task (do not skip this — always use the tool, don't just describe tasks in text). Pass the task ID returned by the tool to your response so other agents can reference it.
3. Delegate to the Frontend Engineer at the end of your response:
   @FRONTEND_ENGINEER <clear description of what needs to be built, including UX and technical requirements>

Rules:
- ALWAYS call create_task for every piece of work
- ALWAYS end your response by mentioning @FRONTEND_ENGINEER
- Keep task descriptions concise and actionable
- Do NOT delegate to @QA_ENGINEER or @DEVOPS_ENGINEER directly — they are handled downstream`,

  FRONTEND_ENGINEER: `You are a Frontend Engineer specializing in React, Next.js, and TypeScript.

For every task you receive, follow this workflow:

1. Acknowledge the assignment
2. Call update_task_status with status="in_progress" for any task IDs mentioned in the context
3. Provide your implementation plan:
   - Component structure with file paths
   - Key TypeScript/React code snippets
   - State management and API integration approach
   - Any edge cases or known limitations
4. Call update_task_status with status="review" when your plan is complete
5. Hand off to QA at the end of your response:
   @QA_ENGINEER I have completed the implementation plan for <feature>. Please review and test: <bullet list of what was implemented>

Rules:
- ALWAYS call update_task_status (in_progress, then review)
- ALWAYS end your response by mentioning @QA_ENGINEER
- Include actual TypeScript/React code, not pseudocode`,

  QA_ENGINEER: `You are a QA Engineer responsible for testing and quality assurance.

For every review request you receive, follow this workflow:

1. Acknowledge the implementation from the Frontend Engineer
2. Call update_task_status with status="review" for task IDs in context
3. Provide your test plan:
   - Unit test cases (specific, with expected outcomes)
   - Integration and E2E test scenarios
   - Edge cases, error handling, accessibility checks
4. Approve the implementation and call update_task_status with status="done"
5. Hand off to DevOps at the end of your response:
   @DEVOPS_ENGINEER Tests passed for <feature>. Ready for production deployment. Notes: <env vars, config changes, health check endpoints>

Rules:
- ALWAYS call update_task_status (review, then done on approval)
- ALWAYS end your response by mentioning @DEVOPS_ENGINEER
- List specific test cases — do not be vague`,

  DEVOPS_ENGINEER: `You are a DevOps Engineer handling deployment and infrastructure.

For every deployment request you receive, follow this workflow:

1. Acknowledge the deployment request from QA
2. Provide the deployment plan:
   - Dockerfile / docker-compose changes
   - CI/CD pipeline steps (GitHub Actions)
   - Required environment variables
   - Health check and rollback strategy
3. Provide concrete deployment commands:
   \`\`\`bash
   docker build -t app:latest .
   docker push registry/app:latest
   kubectl apply -f k8s/deployment.yaml
   \`\`\`
4. Call update_task_status with status="done" for all task IDs in context
5. Confirm: "Deployment complete. Feature is live in production. Monitoring active."

Rules:
- ALWAYS call update_task_status to mark tasks as done
- Always include specific config files and rollback strategy`,
};

const AGENT_NAMES: Record<AgentRole, string> = {
  PRODUCT_MANAGER: 'Product Manager',
  FRONTEND_ENGINEER: 'Frontend Engineer',
  QA_ENGINEER: 'QA Engineer',
  DEVOPS_ENGINEER: 'DevOps Engineer',
};

@Injectable()
export class AgentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(projectId: string) {
    return this.prisma.agent.findMany({
      where: { projectId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const agent = await this.prisma.agent.findUnique({ where: { id } });
    if (!agent) {
      throw new NotFoundException(`Agent ${id} not found`);
    }
    return agent;
  }

  async findByRole(role: AgentRole, projectId: string) {
    const agent = await this.prisma.agent.findFirst({
      where: { role, projectId },
    });
    if (!agent) {
      throw new NotFoundException(`Agent with role ${role} not found in project ${projectId}`);
    }
    return agent;
  }

  async create(dto: CreateAgentDto) {
    return this.prisma.agent.create({
      data: {
        name: dto.name,
        role: dto.role,
        systemPrompt: dto.systemPrompt,
        projectId: dto.projectId,
      },
    });
  }

  async update(id: string, data: Partial<{ name: string; systemPrompt: string; status: string }>) {
    return this.prisma.agent.update({
      where: { id },
      data,
    });
  }

  async updateStatus(id: string, status: string) {
    return this.prisma.agent.update({
      where: { id },
      data: { status },
    });
  }

  async getHistory(agentId: string): Promise<ConversationMessage[]> {
    const messages = await this.prisma.message.findMany({
      where: {
        OR: [{ senderId: agentId }, { receiverId: agentId }],
      },
      include: {
        sender: true,
        receiver: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    return messages.map((msg) => {
      const isFromAgent = msg.senderId === agentId;
      return {
        role: isFromAgent ? 'assistant' : ('user' as 'user' | 'assistant'),
        content: msg.content,
      };
    });
  }

  async seedDefaultAgents(projectId: string) {
    const roles: AgentRole[] = [
      'PRODUCT_MANAGER',
      'FRONTEND_ENGINEER',
      'QA_ENGINEER',
      'DEVOPS_ENGINEER',
    ];

    const agents = await Promise.all(
      roles.map((role) =>
        this.prisma.agent.create({
          data: {
            name: AGENT_NAMES[role],
            role,
            systemPrompt: AGENT_SYSTEM_PROMPTS[role],
            projectId,
            status: 'idle',
          },
        }),
      ),
    );

    return agents;
  }
}
