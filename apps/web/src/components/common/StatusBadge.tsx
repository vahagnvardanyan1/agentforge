'use client';

import Chip from '@mui/material/Chip';
import type { ChipProps } from '@mui/material/Chip';
import type { AgentStatus, TaskStatus } from '@/types';

type BadgeType = 'task' | 'agent' | 'project';

interface StatusBadgeProps {
  status: string;
  type: BadgeType;
  size?: ChipProps['size'];
}

function getTaskColor(
  status: TaskStatus,
): 'default' | 'info' | 'warning' | 'success' {
  switch (status) {
    case 'todo':
      return 'default';
    case 'in_progress':
      return 'info';
    case 'review':
      return 'warning';
    case 'done':
      return 'success';
    default:
      return 'default';
  }
}

function getAgentColor(
  status: AgentStatus,
): 'default' | 'success' | 'warning' | 'error' {
  switch (status) {
    case 'idle':
      return 'success';
    case 'thinking':
      return 'warning';
    case 'responding':
      return 'warning';
    case 'error':
      return 'error';
    default:
      return 'default';
  }
}

function getProjectColor(
  status: string,
): 'default' | 'success' | 'info' | 'warning' {
  switch (status?.toLowerCase()) {
    case 'active':
      return 'success';
    case 'planning':
      return 'info';
    case 'paused':
      return 'warning';
    default:
      return 'default';
  }
}

function getLabel(status: string, type: BadgeType): string {
  if (type === 'task') {
    const labels: Record<string, string> = {
      todo: 'Todo',
      in_progress: 'In Progress',
      review: 'Review',
      done: 'Done',
    };
    return labels[status] ?? status;
  }
  if (type === 'agent') {
    const labels: Record<string, string> = {
      idle: 'Idle',
      thinking: 'Thinking',
      responding: 'Responding',
      error: 'Error',
    };
    return labels[status] ?? status;
  }
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

export default function StatusBadge({ status, type, size = 'small' }: StatusBadgeProps) {
  let color: ChipProps['color'];

  if (type === 'task') {
    color = getTaskColor(status as TaskStatus);
  } else if (type === 'agent') {
    color = getAgentColor(status as AgentStatus);
  } else {
    color = getProjectColor(status);
  }

  return (
    <Chip
      label={getLabel(status, type)}
      color={color}
      size={size}
      variant="filled"
    />
  );
}
