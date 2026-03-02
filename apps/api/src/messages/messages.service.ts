import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';

@Injectable()
export class MessagesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateMessageDto) {
    return this.prisma.message.create({
      data: {
        content: dto.content,
        type: dto.type ?? 'text',
        senderId: dto.senderId,
        receiverId: dto.receiverId,
        channelId: dto.channelId,
        metadata: dto.metadata,
      },
      include: {
        sender: true,
        receiver: true,
        channel: true,
      },
    });
  }

  async findByChannel(channelId: string) {
    const channel = await this.prisma.channel.findUnique({
      where: { id: channelId },
    });
    if (!channel) {
      throw new NotFoundException(`Channel ${channelId} not found`);
    }

    return this.prisma.message.findMany({
      where: { channelId },
      include: {
        sender: true,
        receiver: true,
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findByProject(projectId: string) {
    return this.prisma.message.findMany({
      where: {
        channel: {
          projectId,
        },
      },
      include: {
        sender: true,
        receiver: true,
        channel: true,
      },
      orderBy: { createdAt: 'asc' },
    });
  }
}
