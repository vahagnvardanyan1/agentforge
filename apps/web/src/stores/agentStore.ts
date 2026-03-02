'use client';

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { AgentStatus, AgentEvent, Message, Task } from '@/types';

const MAX_EVENTS = 50;

interface AgentState {
  agentStatuses: Record<string, AgentStatus>;
  thinkingAgents: Set<string>;
  thinkingAgentNames: Record<string, { name: string; role: string }>;
  messages: Message[];
  tasks: Task[];
  events: AgentEvent[];
  selectedChannelId: string | null;
  currentProjectId: string | null;
}

interface AgentActions {
  setAgentStatus: (agentId: string, status: AgentStatus) => void;
  setThinking: (agentId: string, thinking: boolean, agentName?: string, agentRole?: string) => void;
  addMessage: (msg: Message) => void;
  setMessages: (msgs: Message[]) => void;
  setTasks: (tasks: Task[]) => void;
  updateTask: (task: Task) => void;
  addEvent: (event: Omit<AgentEvent, 'id'>) => void;
  clearEvents: () => void;
  setSelectedChannel: (id: string | null) => void;
  setCurrentProject: (id: string | null) => void;
}

type AgentStore = AgentState & AgentActions;

const useAgentStore = create<AgentStore>()(
  devtools(
    (set) => ({
      agentStatuses: {},
      thinkingAgents: new Set<string>(),
      thinkingAgentNames: {},
      messages: [],
      tasks: [],
      events: [],
      selectedChannelId: null,
      currentProjectId: null,

      setAgentStatus: (agentId, status) =>
        set(
          (state) => ({
            agentStatuses: { ...state.agentStatuses, [agentId]: status },
          }),
          undefined,
          'setAgentStatus',
        ),

      setThinking: (agentId, thinking, agentName, agentRole) =>
        set(
          (state) => {
            const next = new Set(state.thinkingAgents);
            const nextNames = { ...state.thinkingAgentNames };
            if (thinking) {
              next.add(agentId);
              if (agentName) nextNames[agentId] = { name: agentName, role: agentRole ?? '' };
            } else {
              next.delete(agentId);
              delete nextNames[agentId];
            }
            return { thinkingAgents: next, thinkingAgentNames: nextNames };
          },
          undefined,
          'setThinking',
        ),

      addMessage: (msg) =>
        set(
          (state) => {
            // Replace optimistic message with real one (same content + channelId)
            const withoutOptimistic = state.messages.filter(
              (m) => !(m.isOptimistic && m.channelId === msg.channelId),
            );
            const exists = withoutOptimistic.some((m) => m.id === msg.id);
            if (exists) return state;
            return { messages: [...withoutOptimistic, msg] };
          },
          undefined,
          'addMessage',
        ),

      setMessages: (msgs) =>
        set(
          (state) => ({
            // Keep any optimistic messages not yet replaced
            messages: [
              ...state.messages.filter((m) => m.isOptimistic),
              ...msgs,
            ],
          }),
          undefined,
          'setMessages',
        ),

      setTasks: (tasks) => set({ tasks }, undefined, 'setTasks'),

      updateTask: (task) =>
        set(
          (state) => {
            const idx = state.tasks.findIndex((t) => t.id === task.id);
            if (idx === -1) {
              return { tasks: [...state.tasks, task] };
            }
            const next = [...state.tasks];
            next[idx] = { ...next[idx], ...task };
            return { tasks: next };
          },
          undefined,
          'updateTask',
        ),

      addEvent: (event) =>
        set(
          (state) => {
            const newEvent: AgentEvent = {
              ...event,
              id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            };
            const next = [...state.events, newEvent];
            return { events: next.slice(-MAX_EVENTS) };
          },
          undefined,
          'addEvent',
        ),

      clearEvents: () => set({ events: [] }, undefined, 'clearEvents'),

      setSelectedChannel: (id) =>
        set({ selectedChannelId: id }, undefined, 'setSelectedChannel'),

      setCurrentProject: (id) =>
        set({ currentProjectId: id }, undefined, 'setCurrentProject'),
    }),
    { name: 'AgentStore' },
  ),
);

export default useAgentStore;
