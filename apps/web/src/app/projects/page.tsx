'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Divider from '@mui/material/Divider';
import AddIcon from '@mui/icons-material/Add';
import FolderOffIcon from '@mui/icons-material/FolderOff';
import MainLayout from '@/components/layout/MainLayout';
import ProjectCard from '@/components/projects/ProjectCard';
import CreateProjectDialog from '@/components/projects/CreateProjectDialog';
import { useProjects } from '@/hooks/useProject';

export default function ProjectsPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const { data: projects, isLoading, isError } = useProjects();

  return (
    <MainLayout>
      <Box sx={{ p: 4 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2,
          }}
        >
          <Box>
            <Typography variant="h4" fontWeight={700}>
              Projects
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              {isLoading
                ? 'Loading...'
                : `${projects?.length ?? 0} project${(projects?.length ?? 0) !== 1 ? 's' : ''}`}
            </Typography>
          </Box>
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
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Grid item key={i} xs={12} sm={6} md={4}>
                <Skeleton variant="rounded" height={160} />
              </Grid>
            ))}
          </Grid>
        ) : isError ? (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <Typography color="error">Failed to load projects. Is the API running?</Typography>
          </Box>
        ) : !projects || projects.length === 0 ? (
          <Box
            sx={{
              py: 10,
              textAlign: 'center',
              border: '1px dashed rgba(148, 163, 184, 0.2)',
              borderRadius: 3,
            }}
          >
            <FolderOffIcon sx={{ fontSize: 56, color: 'text.secondary', mb: 2, opacity: 0.4 }} />
            <Typography variant="h6" color="text.secondary" mb={1}>
              No projects found
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Create your first project to start collaborating with AI agents.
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
            {projects.map((project) => (
              <Grid item key={project.id} xs={12} sm={6} md={4}>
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
