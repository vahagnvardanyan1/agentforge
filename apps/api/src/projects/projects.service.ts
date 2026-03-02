import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AgentsService } from '../agents/agents.service';
import { CreateProjectDto } from './dto/create-project.dto';

const DEFAULT_CHANNELS = [
  { name: 'general', type: 'group' },
  { name: 'pm-frontend', type: 'direct' },
  { name: 'pm-qa', type: 'direct' },
  { name: 'qa-frontend', type: 'direct' },
  { name: 'pm-devops', type: 'direct' },
];

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly agentsService: AgentsService,
  ) {}

  async findAll() {
    return this.prisma.project.findMany({
      include: {
        _count: {
          select: { agents: true, channels: true, tasks: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        agents: {
          orderBy: { createdAt: 'asc' },
        },
        channels: {
          orderBy: { createdAt: 'asc' },
        },
        tasks: {
          include: { assignee: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project ${id} not found`);
    }

    return project;
  }

  async create(dto: CreateProjectDto) {
    const project = await this.prisma.project.create({
      data: {
        name: dto.name,
        description: dto.description,
        status: 'active',
      },
    });

    await Promise.all(
      DEFAULT_CHANNELS.map((channel) =>
        this.prisma.channel.create({
          data: {
            name: channel.name,
            type: channel.type,
            projectId: project.id,
          },
        }),
      ),
    );

    await this.agentsService.seedDefaultAgents(project.id);

    return this.findOne(project.id);
  }

  async update(id: string, data: Partial<{ name: string; description: string; status: string }>) {
    await this.findOne(id);

    return this.prisma.project.update({
      where: { id },
      data,
      include: {
        agents: true,
        channels: true,
        tasks: { include: { assignee: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.project.delete({
      where: { id },
    });
  }
}
