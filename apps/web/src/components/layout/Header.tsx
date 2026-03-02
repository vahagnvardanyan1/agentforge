'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import Chip from '@mui/material/Chip';
import AgentAvatar from '@/components/agents/AgentAvatar';
import useAgentStore from '@/stores/agentStore';
import type { Agent, Project } from '@/types';

interface HeaderProps {
  project: Project;
  agents: Agent[];
}

const roleShortLabels: Record<string, string> = {
  PRODUCT_MANAGER: 'PM',
  FRONTEND_ENGINEER: 'FE',
  QA_ENGINEER: 'QA',
  DEVOPS_ENGINEER: 'DO',
};

export default function Header({ project, agents }: HeaderProps) {
  const agentStatuses = useAgentStore((state) => state.agentStatuses);

  return (
    <Box
      sx={{
        px: 3,
        py: 1.5,
        borderBottom: '1px solid rgba(148, 163, 184, 0.08)',
        bgcolor: 'background.paper',
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        flexShrink: 0,
      }}
    >
      <Box sx={{ flex: 1 }}>
        <Typography variant="h6" fontWeight={700} noWrap>
          {project.name}
        </Typography>
        {project.description && (
          <Typography variant="caption" color="text.secondary" noWrap>
            {project.description}
          </Typography>
        )}
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        {agents.map((agent) => {
          const liveStatus = agentStatuses[agent.id] ?? agent.status;
          return (
            <Tooltip
              key={agent.id}
              title={`${agent.name} (${roleShortLabels[agent.role] ?? agent.role}) — ${liveStatus}`}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <AgentAvatar role={agent.role} status={liveStatus} size={30} />
              </Box>
            </Tooltip>
          );
        })}
      </Box>

      <Chip
        label={project.status}
        size="small"
        color="success"
        variant="outlined"
      />
    </Box>
  );
}
