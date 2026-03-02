'use client';

import { useState } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Collapse from '@mui/material/Collapse';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import EditIcon from '@mui/icons-material/Edit';
import AgentAvatar from './AgentAvatar';
import AgentConfigDialog from './AgentConfigDialog';
import StatusBadge from '@/components/common/StatusBadge';
import type { Agent } from '@/types';

interface AgentCardProps {
  agent: Agent;
}

const roleLabels: Record<string, string> = {
  PRODUCT_MANAGER: 'Product Manager',
  FRONTEND_ENGINEER: 'Frontend Engineer',
  QA_ENGINEER: 'QA Engineer',
  DEVOPS_ENGINEER: 'DevOps Engineer',
};

export default function AgentCard({ agent }: AgentCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  return (
    <>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
            <AgentAvatar role={agent.role} status={agent.status} size={44} name={agent.name} />

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <Typography variant="subtitle1" fontWeight={600} noWrap>
                  {agent.name}
                </Typography>
                <StatusBadge status={agent.status} type="agent" />
              </Box>
              <Chip
                label={roleLabels[agent.role] ?? agent.role}
                size="small"
                variant="outlined"
                sx={{ borderRadius: 4, fontSize: '0.7rem' }}
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <IconButton
                size="small"
                onClick={() => setEditOpen(true)}
                sx={{ color: 'text.secondary' }}
              >
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onClick={() => setExpanded((v) => !v)}
                sx={{
                  color: 'text.secondary',
                  transform: expanded ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.2s',
                }}
              >
                <ExpandMoreIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>

          <Collapse in={expanded}>
            <Divider sx={{ my: 2 }} />
            <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
              System Prompt
            </Typography>
            <Box
              sx={{
                bgcolor: 'rgba(0,0,0,0.2)',
                borderRadius: 2,
                p: 2,
                maxHeight: 200,
                overflow: 'auto',
              }}
            >
              <Typography
                variant="body2"
                sx={{ fontFamily: 'monospace', fontSize: '0.75rem', whiteSpace: 'pre-wrap' }}
              >
                {agent.systemPrompt}
              </Typography>
            </Box>
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                size="small"
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={() => setEditOpen(true)}
              >
                Edit Prompt
              </Button>
            </Box>
          </Collapse>
        </CardContent>
      </Card>

      <AgentConfigDialog
        agent={agent}
        open={editOpen}
        onClose={() => setEditOpen(false)}
      />
    </>
  );
}
