'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import Tooltip from '@mui/material/Tooltip';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import MainLayout from '@/components/layout/MainLayout';
import AgentAvatar from '@/components/agents/AgentAvatar';
import { useProject } from '@/hooks/useProject';
import { useQuery } from '@tanstack/react-query';
import { getTasks } from '@/lib/api';
import useAgentStore from '@/stores/agentStore';
import type { Task, TaskStatus } from '@/types';

const columns: { status: TaskStatus; label: string; color: string; bgColor: string }[] = [
  { status: 'todo', label: 'Todo', color: '#94A3B8', bgColor: 'rgba(148, 163, 184, 0.06)' },
  { status: 'in_progress', label: 'In Progress', color: '#3B82F6', bgColor: 'rgba(59, 130, 246, 0.06)' },
  { status: 'review', label: 'Review', color: '#F59E0B', bgColor: 'rgba(245, 158, 11, 0.06)' },
  { status: 'done', label: 'Done', color: '#10B981', bgColor: 'rgba(16, 185, 129, 0.06)' },
];

const priorityColors: Record<string, string> = {
  low: '#94A3B8',
  medium: '#F59E0B',
  high: '#EF4444',
};

interface TaskCardProps {
  task: Task;
}

function TaskCard({ task }: TaskCardProps) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        mb: 1.5,
        borderRadius: 2,
        bgcolor: 'rgba(255,255,255,0.02)',
        borderColor: 'rgba(148, 163, 184, 0.12)',
        cursor: 'default',
        transition: 'all 0.15s',
        '&:hover': {
          borderColor: 'rgba(124, 58, 237, 0.35)',
          bgcolor: 'rgba(124, 58, 237, 0.03)',
          transform: 'translateY(-1px)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        },
      }}
    >
      <Typography variant="body2" fontWeight={600} mb={0.75} sx={{ lineHeight: 1.4 }}>
        {task.title}
      </Typography>

      {task.description && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            mb: 1.5,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {task.description}
        </Typography>
      )}

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
        <Chip
          label={task.priority}
          size="small"
          sx={{
            height: 20,
            fontSize: '0.65rem',
            fontWeight: 700,
            bgcolor: `${priorityColors[task.priority]}20`,
            color: priorityColors[task.priority],
            borderRadius: 1,
            textTransform: 'uppercase',
          }}
        />
        {task.assignee && (
          <Tooltip title={task.assignee.name}>
            <Box>
              <AgentAvatar role={task.assignee.role} size={24} name={task.assignee.name} />
            </Box>
          </Tooltip>
        )}
      </Box>
    </Paper>
  );
}

export default function BoardPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const projectId = params.id;

  const { data: project } = useProject(projectId);

  const { data: fetchedTasks, isLoading } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => getTasks(projectId),
    enabled: !!projectId,
    staleTime: 15_000,
  });

  const storeTasks = useAgentStore((state) => state.tasks);
  const setTasks = useAgentStore((state) => state.setTasks);

  useEffect(() => {
    if (fetchedTasks) {
      setTasks(fetchedTasks);
    }
  }, [fetchedTasks, setTasks]);

  const tasks = storeTasks.length > 0 ? storeTasks : (fetchedTasks ?? []);

  const grouped = columns.reduce<Record<TaskStatus, Task[]>>(
    (acc, col) => {
      acc[col.status] = tasks.filter((t) => t.status === col.status);
      return acc;
    },
    { todo: [], in_progress: [], review: [], done: [] },
  );

  return (
    <MainLayout>
      <Box sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => router.push(`/projects/${projectId}`)}
            variant="outlined"
            size="small"
          >
            Back to Project
          </Button>
          <Divider orientation="vertical" flexItem />
          <Box>
            <Typography variant="h5" fontWeight={700}>
              {project?.name ?? 'Project'} — Kanban Board
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {tasks.length} task{tasks.length !== 1 ? 's' : ''} total
            </Typography>
          </Box>
        </Box>

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={2} sx={{ alignItems: 'flex-start' }}>
            {columns.map((col) => (
              <Grid item key={col.status} xs={12} sm={6} md={3}>
                <Box
                  sx={{
                    bgcolor: col.bgColor,
                    borderRadius: 3,
                    border: `1px solid ${col.color}30`,
                    p: 2,
                    minHeight: 400,
                  }}
                >
                  {/* Column header */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        bgcolor: col.color,
                        boxShadow: `0 0 8px ${col.color}`,
                      }}
                    />
                    <Typography variant="subtitle2" fontWeight={700} color={col.color}>
                      {col.label}
                    </Typography>
                    <Chip
                      label={grouped[col.status].length}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: '0.7rem',
                        ml: 'auto',
                        bgcolor: `${col.color}20`,
                        color: col.color,
                        fontWeight: 700,
                        borderRadius: 1,
                      }}
                    />
                  </Box>

                  <Divider sx={{ mb: 2, borderColor: `${col.color}30` }} />

                  {grouped[col.status].length === 0 ? (
                    <Box
                      sx={{
                        py: 4,
                        textAlign: 'center',
                        border: `1px dashed ${col.color}30`,
                        borderRadius: 2,
                      }}
                    >
                      <Typography variant="caption" color="text.secondary">
                        No tasks
                      </Typography>
                    </Box>
                  ) : (
                    grouped[col.status].map((task) => (
                      <TaskCard key={task.id} task={task} />
                    ))
                  )}
                </Box>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </MainLayout>
  );
}
