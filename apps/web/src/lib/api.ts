import axios from 'axios';
import type { Agent, Channel, Message, Project, Task } from '@/types';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data ?? error.message);
    return Promise.reject(error);
  },
);

export async function getProjects(): Promise<Project[]> {
  const { data } = await api.get<Project[]>('/projects');
  return data;
}

export async function getProject(id: string): Promise<Project> {
  const { data } = await api.get<Project>(`/projects/${id}`);
  return data;
}

export async function createProject(
  payload: Pick<Project, 'name'> & { description?: string },
): Promise<Project> {
  const { data } = await api.post<Project>('/projects', payload);
  return data;
}

export async function getChannels(projectId: string): Promise<Channel[]> {
  const { data } = await api.get<Channel[]>(`/channels/project/${projectId}`);
  return data;
}

export async function getMessages(channelId: string): Promise<Message[]> {
  const { data } = await api.get<Message[]>(`/messages/channel/${channelId}`);
  return data;
}

export async function sendGoal(
  projectId: string,
  goal: string,
): Promise<{ message: string; channelId: string }> {
  const { data } = await api.post<{ message: string; channelId: string }>(
    `/projects/${projectId}/goal`,
    { goal },
  );
  return data;
}

export async function getTasks(projectId: string): Promise<Task[]> {
  const { data } = await api.get<Task[]>(`/projects/${projectId}/tasks`);
  return data;
}

export async function getAgents(projectId: string): Promise<Agent[]> {
  const { data } = await api.get<Agent[]>(`/agents?projectId=${projectId}`);
  return data;
}

export async function updateAgent(
  id: string,
  payload: Partial<Pick<Agent, 'name' | 'systemPrompt' | 'status'>>,
): Promise<Agent> {
  const { data } = await api.patch<Agent>(`/agents/${id}`, payload);
  return data;
}

export default api;
