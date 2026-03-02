import { AgentRole } from '@prisma/client';

export class Agent {
  id: string;
  name: string;
  role: AgentRole;
  systemPrompt: string;
  status: string;
  projectId: string;
  createdAt: Date;
}
