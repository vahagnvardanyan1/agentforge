'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import type { Task, TaskStatus } from '@/types';

interface KanbanBoardProps {
  tasks: Task[];
}

const columns: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'todo', label: 'Todo', color: '#94A3B8' },
  { status: 'in_progress', label: 'In Progress', color: '#3B82F6' },
  { status: 'review', label: 'Review', color: '#F59E0B' },
  { status: 'done', label: 'Done', color: '#10B981' },
];

const priorityColors: Record<string, string> = {
  low: '#94A3B8',
  medium: '#F59E0B',
  high: '#EF4444',
};

interface TaskCardMiniProps {
  task: Task;
}

function TaskCardMini({ task }: TaskCardMiniProps) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        mb: 1,
        borderRadius: 2,
        bgcolor: 'rgba(255,255,255,0.02)',
        borderColor: 'rgba(148, 163, 184, 0.12)',
        cursor: 'default',
        '&:hover': {
          borderColor: 'rgba(124, 58, 237, 0.3)',
          bgcolor: 'rgba(124, 58, 237, 0.04)',
        },
        transition: 'all 0.15s',
      }}
    >
      <Typography variant="body2" fontWeight={500} sx={{ mb: 1, lineHeight: 1.4 }}>
        {task.title}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Chip
          label={task.priority}
          size="small"
          sx={{
            height: 18,
            fontSize: '0.65rem',
            fontWeight: 700,
            bgcolor: `${priorityColors[task.priority]}20`,
            color: priorityColors[task.priority],
            borderRadius: 1,
          }}
        />
        {task.assignee && (
          <Tooltip title={task.assignee.name}>
            <Typography variant="caption" color="text.secondary" noWrap>
              {task.assignee.name.split(' ').map((w) => w[0]).join('')}
            </Typography>
          </Tooltip>
        )}
      </Box>
    </Paper>
  );
}

export default function KanbanBoard({ tasks }: KanbanBoardProps) {
  const grouped = columns.reduce<Record<TaskStatus, Task[]>>(
    (acc, col) => {
      acc[col.status] = tasks.filter((t) => t.status === col.status);
      return acc;
    },
    { todo: [], in_progress: [], review: [], done: [] },
  );

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 0,
        height: '100%',
        overflow: 'auto',
      }}
    >
      {columns.map((col) => (
        <Box key={col.status} sx={{ mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: col.color,
                flexShrink: 0,
              }}
            />
            <Typography variant="overline" color="text.secondary" fontWeight={700} fontSize="0.65rem">
              {col.label}
            </Typography>
            <Chip
              label={grouped[col.status].length}
              size="small"
              sx={{
                height: 18,
                fontSize: '0.7rem',
                bgcolor: 'rgba(148, 163, 184, 0.1)',
                borderRadius: 1,
              }}
            />
          </Box>
          <Divider sx={{ mb: 1 }} />

          {grouped[col.status].length === 0 ? (
            <Box
              sx={{
                py: 1.5,
                px: 1,
                border: '1px dashed rgba(148, 163, 184, 0.15)',
                borderRadius: 2,
                textAlign: 'center',
              }}
            >
              <Typography variant="caption" color="text.secondary">
                No tasks
              </Typography>
            </Box>
          ) : (
            grouped[col.status].map((task) => (
              <TaskCardMini key={task.id} task={task} />
            ))
          )}
        </Box>
      ))}
    </Box>
  );
}
