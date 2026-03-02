import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { ChannelsService } from './channels.service';
import { IsString, IsOptional } from 'class-validator';

class CreateChannelDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsString()
  projectId: string;
}

@Controller('channels')
export class ChannelsController {
  constructor(private readonly channelsService: ChannelsService) {}

  @Get('project/:projectId')
  findByProject(@Param('projectId') projectId: string) {
    return this.channelsService.findByProject(projectId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.channelsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateChannelDto) {
    return this.channelsService.create(dto);
  }
}
