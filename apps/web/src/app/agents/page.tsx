'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import MainLayout from '@/components/layout/MainLayout';
import AgentCard from '@/components/agents/AgentCard';
import { useProjects } from '@/hooks/useProject';
import { useAgents } from '@/hooks/useAgents';

const roleLabels: Record<string, string> = {
  PRODUCT_MANAGER: 'Product Manager',
  FRONTEND_ENGINEER: 'Frontend Engineer',
  QA_ENGINEER: 'QA Engineer',
  DEVOPS_ENGINEER: 'DevOps Engineer',
};

const canCommunicate: Record<string, string[]> = {
  PRODUCT_MANAGER: ['FRONTEND_ENGINEER', 'QA_ENGINEER', 'DEVOPS_ENGINEER'],
  FRONTEND_ENGINEER: ['PRODUCT_MANAGER', 'QA_ENGINEER'],
  QA_ENGINEER: ['PRODUCT_MANAGER', 'FRONTEND_ENGINEER', 'DEVOPS_ENGINEER'],
  DEVOPS_ENGINEER: ['PRODUCT_MANAGER', 'QA_ENGINEER'],
};

export default function AgentsPage() {
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const { data: projects, isLoading: projectsLoading } = useProjects();
  const { data: agents, isLoading: agentsLoading } = useAgents(selectedProjectId || null);

  const allRoles = ['PRODUCT_MANAGER', 'FRONTEND_ENGINEER', 'QA_ENGINEER', 'DEVOPS_ENGINEER'];

  return (
    <MainLayout>
      <Box sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 3 }}>
          <Box>
            <Typography variant="h4" fontWeight={700}>
              Agents
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Configure and manage AI agents across projects
            </Typography>
          </Box>

          <FormControl size="small" sx={{ minWidth: 220 }}>
            <InputLabel>Filter by Project</InputLabel>
            <Select
              value={selectedProjectId}
              label="Filter by Project"
              onChange={(e) => setSelectedProjectId(e.target.value)}
            >
              <MenuItem value="">All Projects</MenuItem>
              {(projects ?? []).map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* Agents grid */}
        {agentsLoading || projectsLoading ? (
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {[1, 2, 3, 4].map((i) => (
              <Grid item key={i} xs={12} sm={6} md={3}>
                <Skeleton variant="rounded" height={140} />
              </Grid>
            ))}
          </Grid>
        ) : !agents || agents.length === 0 ? (
          <Box
            sx={{
              py: 6,
              textAlign: 'center',
              border: '1px dashed rgba(148, 163, 184, 0.2)',
              borderRadius: 3,
              mb: 4,
            }}
          >
            <Typography color="text.secondary">
              {selectedProjectId
                ? 'No agents found for this project.'
                : 'Select a project to view its agents.'}
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {agents.map((agent) => (
              <Grid item key={agent.id} xs={12} sm={6} md={3}>
                <AgentCard agent={agent} />
              </Grid>
            ))}
          </Grid>
        )}

        {/* Capability matrix */}
        <Typography variant="h6" fontWeight={700} mb={2}>
          Agent Communication Matrix
        </Typography>
        <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'rgba(255,255,255,0.03)' }}>
                <TableCell sx={{ fontWeight: 700, borderRight: '1px solid rgba(148,163,184,0.1)' }}>
                  From / To
                </TableCell>
                {allRoles.map((role) => (
                  <TableCell key={role} align="center" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                    {roleLabels[role]}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {allRoles.map((fromRole) => (
                <TableRow key={fromRole} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' } }}>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.82rem', borderRight: '1px solid rgba(148,163,184,0.1)' }}>
                    {roleLabels[fromRole]}
                  </TableCell>
                  {allRoles.map((toRole) => {
                    const canTalk = fromRole !== toRole && canCommunicate[fromRole]?.includes(toRole);
                    return (
                      <TableCell key={toRole} align="center">
                        {fromRole === toRole ? (
                          <Typography variant="caption" color="text.secondary">
                            —
                          </Typography>
                        ) : (
                          <Chip
                            label={canTalk ? 'Yes' : 'No'}
                            size="small"
                            color={canTalk ? 'success' : 'default'}
                            variant={canTalk ? 'filled' : 'outlined'}
                            sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700 }}
                          />
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      </Box>
    </MainLayout>
  );
}
