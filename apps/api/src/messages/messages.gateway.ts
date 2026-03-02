import { Logger } from '@nestjs/common';
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

interface JoinProjectPayload {
  projectId: string;
}

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class MessagesGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(MessagesGateway.name);

  afterInit(): void {
    this.logger.log('WebSocket gateway initialized');
  }

  handleConnection(client: Socket): void {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join:project')
  handleJoinProject(
    @MessageBody() payload: JoinProjectPayload,
    @ConnectedSocket() client: Socket,
  ): void {
    const room = `project:${payload.projectId}`;
    void client.join(room);
    this.logger.log(`Client ${client.id} joined room ${room}`);
    client.emit('joined:project', { projectId: payload.projectId, room });
  }

  emitAgentMessage(
    projectId: string,
    message: Record<string, unknown>,
  ): void {
    this.server.to(`project:${projectId}`).emit('agent:message', message);
  }

  emitAgentStatus(projectId: string, agentId: string, status: string): void {
    this.server.to(`project:${projectId}`).emit('agent:status', {
      agentId,
      status,
    });
  }

  emitAgentThinking(
    projectId: string,
    agentId: string,
    thinking: boolean,
    agentName?: string,
    agentRole?: string,
  ): void {
    this.server.to(`project:${projectId}`).emit('agent:thinking', {
      agentId,
      thinking,
      agentName,
      agentRole,
    });
  }

  emitTaskUpdate(projectId: string, task: Record<string, unknown>): void {
    this.server.to(`project:${projectId}`).emit('task:update', task);
  }

  emitAgentEvent(
    projectId: string,
    event: {
      type: string;
      agentName?: string;
      agentRole?: string;
      tool?: string;
      details: string;
    },
  ): void {
    this.server.to(`project:${projectId}`).emit('agent:event', {
      ...event,
      timestamp: new Date().toISOString(),
    });
  }
}
