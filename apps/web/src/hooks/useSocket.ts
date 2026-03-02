'use client';

import { useEffect, useState } from 'react';
import { getSocket, joinProject, leaveProject } from '@/lib/socket';
import useAgentStore from '@/stores/agentStore';
import type { AgentStatus, AgentEvent, Message, Task } from '@/types';

interface AgentStatusEvent {
  agentId: string;
  status: AgentStatus;
}

interface AgentThinkingEvent {
  agentId: string;
  thinking: boolean;
  agentName?: string;
  agentRole?: string;
}

interface UseSocketReturn {
  connected: boolean;
}

export function useSocket(projectId: string | null): UseSocketReturn {
  const [connected, setConnected] = useState(false);
  const setAgentStatus = useAgentStore((state) => state.setAgentStatus);
  const setThinking = useAgentStore((state) => state.setThinking);
  const addMessage = useAgentStore((state) => state.addMessage);
  const updateTask = useAgentStore((state) => state.updateTask);
  const addEvent = useAgentStore((state) => state.addEvent);

  useEffect(() => {
    if (!projectId) return;

    const socket = getSocket();

    const handleConnect = () => setConnected(true);
    const handleDisconnect = () => setConnected(false);

    const handleAgentMessage = (msg: Message) => {
      addMessage(msg);
    };

    const handleAgentStatus = ({ agentId, status }: AgentStatusEvent) => {
      setAgentStatus(agentId, status);
    };

    const handleAgentThinking = ({ agentId, thinking, agentName, agentRole }: AgentThinkingEvent) => {
      setThinking(agentId, thinking, agentName, agentRole);
      if (thinking && agentName) {
        addEvent({
          type: 'agent_thinking',
          agentName,
          agentRole,
          details: `${agentName} is thinking...`,
          timestamp: new Date().toISOString(),
        });
      }
    };

    const handleTaskUpdate = (task: Task) => {
      updateTask(task);
    };

    const handleAgentEvent = (event: Omit<AgentEvent, 'id'>) => {
      addEvent(event);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('agent:message', handleAgentMessage);
    socket.on('agent:status', handleAgentStatus);
    socket.on('agent:thinking', handleAgentThinking);
    socket.on('task:update', handleTaskUpdate);
    socket.on('agent:event', handleAgentEvent);

    joinProject(projectId);
    if (socket.connected) {
      setConnected(true);
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('agent:message', handleAgentMessage);
      socket.off('agent:status', handleAgentStatus);
      socket.off('agent:thinking', handleAgentThinking);
      socket.off('task:update', handleTaskUpdate);
      socket.off('agent:event', handleAgentEvent);
      leaveProject(projectId);
    };
  }, [projectId, addMessage, setAgentStatus, setThinking, updateTask, addEvent]);

  return { connected };
}
