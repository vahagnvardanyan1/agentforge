import { IsString, IsOptional } from 'class-validator';

export class AgentMessageDto {
  @IsString()
  agentId: string;

  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  channelId?: string;
}
