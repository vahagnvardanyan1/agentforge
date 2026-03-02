import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
} from '@nestjs/common';
import { AgentsService } from './agents.service';
import { CreateAgentDto } from './dto/create-agent.dto';
import { AgentRole } from '@prisma/client';

@Controller('agents')
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Get()
  findAll(@Query('projectId') projectId: string) {
    return this.agentsService.findAll(projectId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.agentsService.findOne(id);
  }

  @Get(':id/history')
  getHistory(@Param('id') id: string) {
    return this.agentsService.getHistory(id);
  }

  @Post()
  create(@Body() dto: CreateAgentDto) {
    return this.agentsService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() data: Partial<{ name: string; systemPrompt: string; status: string }>,
  ) {
    return this.agentsService.update(id, data);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.agentsService.updateStatus(id, status);
  }

  @Get('role/:role')
  findByRole(
    @Param('role') role: AgentRole,
    @Query('projectId') projectId: string,
  ) {
    return this.agentsService.findByRole(role, projectId);
  }
}
