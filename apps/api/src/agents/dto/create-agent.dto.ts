import { IsString, IsEnum } from 'class-validator';
import { AgentRole } from '@prisma/client';

export class CreateAgentDto {
  @IsString()
  name: string;

  @IsEnum(AgentRole)
  role: AgentRole;

  @IsString()
  systemPrompt: string;

  @IsString()
  projectId: string;
}

export { AgentRole };
