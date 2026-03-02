import { Module, forwardRef } from '@nestjs/common';
import { AgentsController } from './agents.controller';
import { AgentsService } from './agents.service';
import { AgentOrchestratorService } from './agent-orchestrator.service';
import { MessagesModule } from '../messages/messages.module';

@Module({
  imports: [forwardRef(() => MessagesModule)],
  controllers: [AgentsController],
  providers: [AgentsService, AgentOrchestratorService],
  exports: [AgentsService, AgentOrchestratorService],
})
export class AgentsModule {}
