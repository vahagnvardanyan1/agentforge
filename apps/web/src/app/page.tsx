'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import AddIcon from '@mui/icons-material/Add';
import FolderIcon from '@mui/icons-material/Folder';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import MainLayout from '@/components/layout/MainLayout';
import ProjectCard from '@/components/projects/ProjectCard';
import CreateProjectDialog from '@/components/projects/CreateProjectDialog';
import { useProjects } from '@/hooks/useProject';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: string;
}

function StatCard({ icon, label, value, color }: StatCardProps) {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" mb={0.5}>
              {label}
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              {value}
            </Typography>
          </Box>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 3,
              bgcolor: `${color}20`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const { data: projects, isLoading } = useProjects();

  const activeProjects = projects?.filter((p) => p.status === 'active') ?? [];
  const totalAgents = projects?.reduce((sum, p) => sum + (p.agents?.length ?? 0), 0) ?? 0;
  const allTasks = projects?.flatMap((p) => p.tasks ?? []) ?? [];
  const tasksDone = allTasks.filter((t) => t.status === 'done').length;
  const tasksInProgress = allTasks.filter((t) => t.status === 'in_progress').length;

  const recentProjects = [...(projects ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  ).slice(0, 4);

  return (
    <MainLayout>
      <Box sx={{ p: 4 }}>
        {/* Hero */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 3,
                background: 'linear-gradient(135deg, #7C3AED, #06B6D4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(124, 58, 237, 0.4)',
              }}
            >
              <AutoAwesomeIcon sx={{ color: '#fff', fontSize: 26 }} />
            </Box>
            <Box>
              <Typography
                variant="h3"
                fontWeight={800}
                sx={{
                  background: 'linear-gradient(135deg, #7C3AED, #06B6D4)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  lineHeight: 1.2,
                }}
              >
                AgentForge
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Multi-agent AI collaboration platform
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Stats row */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            {isLoading ? (
              <Skeleton variant="rounded" height={100} />
            ) : (
              <StatCard
                icon={<FolderIcon />}
                label="Active Projects"
                value={activeProjects.length}
                color="#7C3AED"
              />
            )}
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            {isLoading ? (
              <Skeleton variant="rounded" height={100} />
            ) : (
              <StatCard
                icon={<SmartToyIcon />}
                label="Total Agents"
                value={totalAgents}
                color="#06B6D4"
              />
            )}
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            {isLoading ? (
              <Skeleton variant="rounded" height={100} />
            ) : (
              <StatCard
                icon={<TrendingUpIcon />}
                label="Tasks In Progress"
                value={tasksInProgress}
                color="#F59E0B"
              />
            )}
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            {isLoading ? (
              <Skeleton variant="rounded" height={100} />
            ) : (
              <StatCard
                icon={<TaskAltIcon />}
                label="Tasks Completed"
                value={tasksDone}
                color="#10B981"
              />
            )}
          </Grid>
        </Grid>

        {/* Recent Projects */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h5" fontWeight={700}>
            Recent Projects
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateOpen(true)}
          >
            New Project
          </Button>
        </Box>
        <Divider sx={{ mb: 3 }} />

        {isLoading ? (
          <Grid container spacing={3}>
            {[1, 2, 3, 4].map((i) => (
              <Grid item key={i} xs={12} sm={6} md={3}>
                <Skeleton variant="rounded" height={160} />
              </Grid>
            ))}
          </Grid>
        ) : recentProjects.length === 0 ? (
          <Box
            sx={{
              py: 8,
              textAlign: 'center',
              border: '1px dashed rgba(148, 163, 184, 0.2)',
              borderRadius: 3,
            }}
          >
            <FolderIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
            <Typography variant="h6" color="text.secondary">
              No projects yet
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Create your first project to get started with AgentForge
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setCreateOpen(true)}
            >
              Create First Project
            </Button>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {recentProjects.map((project) => (
              <Grid item key={project.id} xs={12} sm={6} md={3}>
                <ProjectCard project={project} />
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      <CreateProjectDialog open={createOpen} onClose={() => setCreateOpen(false)} />
    </MainLayout>
  );
}
