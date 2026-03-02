'use client';

import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import Box from '@mui/material/Box';
import PersonIcon from '@mui/icons-material/Person';
import CodeIcon from '@mui/icons-material/Code';
import BugReportIcon from '@mui/icons-material/BugReport';
import CloudIcon from '@mui/icons-material/Cloud';
import type { AgentRole, AgentStatus } from '@/types';

interface AgentAvatarProps {
  role: AgentRole;
  status?: AgentStatus;
  size?: number;
  name?: string;
}

const roleConfig: Record<
  AgentRole,
  { color: string; bgColor: string; icon: React.ReactNode; label: string }
> = {
  PRODUCT_MANAGER: {
    color: '#F59E0B',
    bgColor: 'rgba(245, 158, 11, 0.15)',
    icon: <PersonIcon fontSize="small" />,
    label: 'PM',
  },
  FRONTEND_ENGINEER: {
    color: '#3B82F6',
    bgColor: 'rgba(59, 130, 246, 0.15)',
    icon: <CodeIcon fontSize="small" />,
    label: 'FE',
  },
  QA_ENGINEER: {
    color: '#10B981',
    bgColor: 'rgba(16, 185, 129, 0.15)',
    icon: <BugReportIcon fontSize="small" />,
    label: 'QA',
  },
  DEVOPS_ENGINEER: {
    color: '#EF4444',
    bgColor: 'rgba(239, 68, 68, 0.15)',
    icon: <CloudIcon fontSize="small" />,
    label: 'DO',
  },
};

const statusColors: Record<AgentStatus, string> = {
  idle: '#10B981',
  thinking: '#F59E0B',
  responding: '#3B82F6',
  error: '#EF4444',
};

export default function AgentAvatar({
  role,
  status,
  size = 36,
  name,
}: AgentAvatarProps) {
  const config = roleConfig[role];
  const isThinking = status === 'thinking' || status === 'responding';

  return (
    <Tooltip title={name ?? config.label} placement="top">
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <Avatar
          sx={{
            width: size,
            height: size,
            bgcolor: config.bgColor,
            color: config.color,
            border: `2px solid ${config.color}40`,
            animation: isThinking ? 'pulse 1.5s ease-in-out infinite' : 'none',
            '@keyframes pulse': {
              '0%': { boxShadow: `0 0 0 0 ${config.color}60` },
              '70%': { boxShadow: `0 0 0 6px ${config.color}00` },
              '100%': { boxShadow: `0 0 0 0 ${config.color}00` },
            },
          }}
        >
          {config.icon}
        </Avatar>
        {status && (
          <Box
            sx={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              width: size / 3.5,
              height: size / 3.5,
              borderRadius: '50%',
              bgcolor: statusColors[status],
              border: '2px solid #1E293B',
              animation:
                isThinking ? 'statusPulse 1s ease-in-out infinite' : 'none',
              '@keyframes statusPulse': {
                '0%, 100%': { transform: 'scale(1)' },
                '50%': { transform: 'scale(1.3)' },
              },
            }}
          />
        )}
      </Box>
    </Tooltip>
  );
}
