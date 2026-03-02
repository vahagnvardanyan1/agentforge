export type AgentRole =
  | 'PRODUCT_MANAGER'
  | 'FRONTEND_ENGINEER'
  | 'QA_ENGINEER'
  | 'DEVOPS_ENGINEER';

export type AgentStatus = 'idle' | 'thinking' | 'responding' | 'error';

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';

export type MessageType = 'text' | 'code' | 'task_update' | 'system' | 'user_goal';

export type AgentEventType =
  | 'user_goal'
  | 'tool_call'
  | 'task_created'
  | 'task_updated'
  | 'agent_thinking'
  | 'agent_done';

export interface AgentEvent {
  id: string;
  type: AgentEventType;
  agentName?: string;
  agentRole?: string;
  tool?: string;
  details: string;
  timestamp: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  agents?: Agent[];
  channels?: Channel[];
  tasks?: Task[];
}

export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  systemPrompt: string;
  status: AgentStatus;
  projectId: string;
  createdAt: string;
}

export interface Channel {
  id: string;
  name: string;
  type: string;
  projectId: string;
  createdAt: string;
}

export interface Message {
  id: string;
  content: string;
  type: MessageType;
  senderId: string;
  sender?: Agent;
  receiverId?: string;
  receiver?: Agent;
  channelId: string;
  metadata?: string;
  createdAt: string;
  isOptimistic?: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: 'low' | 'medium' | 'high';
  assigneeId?: string;
  assignee?: Agent;
  projectId: string;
  createdAt: string;
  updatedAt: string;
}
