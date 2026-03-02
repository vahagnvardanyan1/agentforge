'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getAgents, updateAgent } from '@/lib/api';
import type { Agent } from '@/types';

export function useAgents(projectId: string | null) {
  return useQuery({
    queryKey: ['agents', projectId],
    queryFn: () => getAgents(projectId!),
    enabled: !!projectId,
    staleTime: 30_000,
  });
}

export function useUpdateAgent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<Pick<Agent, 'name' | 'systemPrompt' | 'status'>>;
    }) => updateAgent(id, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({
        queryKey: ['agents', updated.projectId],
      });
    },
  });
}
