import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { AgentOrchestratorService } from '../agents/agent-orchestrator.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';

@Controller('messages')
export class MessagesController {
  constructor(
    private readonly messagesService: MessagesService,
    @Inject(forwardRef(() => AgentOrchestratorService))
    private readonly orchestratorService: AgentOrchestratorService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('channel/:channelId')
  findByChannel(@Param('channelId') channelId: string) {
    return this.messagesService.findByChannel(channelId);
  }

  @Get('project/:projectId')
  findByProject(@Param('projectId') projectId: string) {
    return this.messagesService.findByProject(projectId);
  }

  @Post()
  async create(@Body() dto: CreateMessageDto) {
    const message = await this.messagesService.create(dto);

    if (dto.type === 'user' || !dto.type || dto.type === 'text') {
      const channel = await this.prisma.channel.findUnique({
        where: { id: dto.channelId },
      });

      if (channel) {
        void this.orchestratorService.processUserGoal(
          channel.projectId,
          dto.content,
          dto.channelId,
        );
      }
    }

    return message;
  }
}
