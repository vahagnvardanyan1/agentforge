'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createProject,
  getProject,
  getProjects,
  sendGoal,
} from '@/lib/api';
import type { Project } from '@/types';

export function useProjects() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
    staleTime: 30_000,
  });
}

export function useProject(id: string | null) {
  return useQuery({
    queryKey: ['projects', id],
    queryFn: () => getProject(id!),
    enabled: !!id,
    staleTime: 30_000,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Pick<Project, 'name'> & { description?: string }) =>
      createProject(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useSendGoal() {
  return useMutation({
    mutationFn: ({
      projectId,
      goal,
    }: {
      projectId: string;
      goal: string;
    }) => sendGoal(projectId, goal),
  });
}
