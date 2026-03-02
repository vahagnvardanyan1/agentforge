import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { AgentOrchestratorService } from '../agents/agent-orchestrator.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { IsString } from 'class-validator';

class GoalDto {
  @IsString()
  goal: string;
}

class UpdateProjectDto {
  name?: string;
  description?: string;
  status?: string;
}

@Controller('projects')
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
    private readonly orchestratorService: AgentOrchestratorService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  findAll() {
    return this.projectsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateProjectDto) {
    return this.projectsService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: UpdateProjectDto) {
    return this.projectsService.update(id, data);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.projectsService.remove(id);
  }

  @Get(':id/tasks')
  async getTasks(@Param('id') id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: { tasks: { include: { assignee: true }, orderBy: { createdAt: 'desc' } } },
    });
    if (!project) throw new NotFoundException(`Project ${id} not found`);
    return project.tasks;
  }

  @Post(':id/goal')
  async processGoal(@Param('id') id: string, @Body() dto: GoalDto) {
    const project = await this.projectsService.findOne(id);

    const generalChannel = await this.prisma.channel.findFirst({
      where: { projectId: id, name: 'general' },
    });

    if (!generalChannel) {
      return {
        error: 'No general channel found for this project',
        projectId: id,
      };
    }

    void this.orchestratorService.processUserGoal(id, dto.goal, generalChannel.id);

    return {
      message: 'Goal processing started',
      projectId: id,
      projectName: project.name,
      channelId: generalChannel.id,
    };
  }
}
