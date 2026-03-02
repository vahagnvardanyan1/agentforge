'use client';

import { useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import MainLayout from '@/components/layout/MainLayout';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import AgentConversationPanel from '@/components/chat/AgentConversationPanel';
import KanbanBoard from '@/components/projects/KanbanBoard';
import { useProject } from '@/hooks/useProject';
import { useAgents } from '@/hooks/useAgents';
import { useSocket } from '@/hooks/useSocket';
import useAgentStore from '@/stores/agentStore';
import { useQuery } from '@tanstack/react-query';
import { getChannels, getTasks } from '@/lib/api';

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;

  const { connected } = useSocket(projectId);

  const { data: project, isLoading: projectLoading } = useProject(projectId);
  const { data: agents } = useAgents(projectId);

  const { data: channels } = useQuery({
    queryKey: ['channels', projectId],
    queryFn: () => getChannels(projectId),
    enabled: !!projectId,
    staleTime: 30_000,
  });

  const { data: fetchedTasks } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => getTasks(projectId),
    enabled: !!projectId,
    staleTime: 15_000,
  });

  const selectedChannelId = useAgentStore((state) => state.selectedChannelId);
  const setSelectedChannel = useAgentStore((state) => state.setSelectedChannel);
  const setCurrentProject = useAgentStore((state) => state.setCurrentProject);
  const setTasks = useAgentStore((state) => state.setTasks);
  const storeTasks = useAgentStore((state) => state.tasks);

  // Initialize store
  useEffect(() => {
    setCurrentProject(projectId);
    return () => setCurrentProject(null);
  }, [projectId, setCurrentProject]);

  // Auto-select first channel
  useEffect(() => {
    if (channels && channels.length > 0 && !selectedChannelId) {
      setSelectedChannel(channels[0].id);
    }
  }, [channels, selectedChannelId, setSelectedChannel]);

  // Sync tasks to store
  useEffect(() => {
    if (fetchedTasks) {
      setTasks(fetchedTasks);
    }
  }, [fetchedTasks, setTasks]);

  const agentNames = useMemo(() => {
    return (agents ?? []).reduce<Record<string, string>>((acc, a) => {
      acc[a.id] = a.name;
      return acc;
    }, {});
  }, [agents]);

  if (projectLoading) {
    return (
      <MainLayout>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '80vh',
          }}
        >
          <CircularProgress />
        </Box>
      </MainLayout>
    );
  }

  if (!project) {
    return (
      <MainLayout>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '80vh',
          }}
        >
          <Typography color="error">Project not found.</Typography>
        </Box>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Box sx={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)' }}>
        {/* Header */}
        <Header project={project} agents={agents ?? []} />

        {/* Main content: Sidebar | Chat | Kanban */}
        <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left: Channel sidebar */}
          <Box
            sx={{
              width: 250,
              flexShrink: 0,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Sidebar
              channels={channels ?? []}
              selectedChannelId={selectedChannelId}
              onSelect={setSelectedChannel}
            />
          </Box>

          {/* Center: Conversation */}
          <AgentConversationPanel
            channelId={selectedChannelId}
            projectId={projectId}
            agentNames={agentNames}
          />

          {/* Right: Kanban mini board */}
          <Box
            sx={{
              width: 280,
              flexShrink: 0,
              borderLeft: '1px solid rgba(148, 163, 184, 0.08)',
              bgcolor: 'background.paper',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid rgba(148, 163, 184, 0.08)' }}>
              <Typography variant="overline" color="text.secondary" fontWeight={700}>
                Tasks
              </Typography>
            </Box>
            <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
              <KanbanBoard tasks={storeTasks} />
            </Box>
          </Box>
        </Box>

        {/* WS connection indicator */}
        <Box
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            bgcolor: 'background.paper',
            border: '1px solid rgba(148,163,184,0.1)',
            borderRadius: 2,
            px: 1.5,
            py: 0.5,
          }}
        >
          <Box
            sx={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              bgcolor: connected ? '#10B981' : '#EF4444',
            }}
          />
          <Typography variant="caption" color="text.secondary">
            {connected ? 'Live' : 'Disconnected'}
          </Typography>
        </Box>
      </Box>
    </MainLayout>
  );
}
