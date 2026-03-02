import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { ClaudeModule } from './claude/claude.module';
import { AgentsModule } from './agents/agents.module';
import { MessagesModule } from './messages/messages.module';
import { ProjectsModule } from './projects/projects.module';
import { ChannelsModule } from './channels/channels.module';

@Module({
  imports: [
    PrismaModule,
    ClaudeModule,
    AgentsModule,
    MessagesModule,
    ProjectsModule,
    ChannelsModule,
  ],
})
export class AppModule {}
