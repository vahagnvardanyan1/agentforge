'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { useCreateProject } from '@/hooks/useProject';

interface CreateProjectDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: (projectId: string) => void;
}

export default function CreateProjectDialog({
  open,
  onClose,
  onSuccess,
}: CreateProjectDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const router = useRouter();
  const { mutate: createProject, isPending } = useCreateProject();

  const handleSubmit = () => {
    if (!name.trim()) return;
    createProject(
      { name: name.trim(), description: description.trim() || undefined },
      {
        onSuccess: (project) => {
          setName('');
          setDescription('');
          onClose();
          if (onSuccess) {
            onSuccess(project.id);
          } else {
            router.push(`/projects/${project.id}`);
          }
        },
      },
    );
  };

  const handleClose = () => {
    if (!isPending) {
      setName('');
      setDescription('');
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: { bgcolor: 'background.paper', backgroundImage: 'none' },
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              bgcolor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AutoAwesomeIcon sx={{ fontSize: 18, color: '#fff' }} />
          </Box>
          <Box>
            <Typography variant="h6">Create New Project</Typography>
            <Typography variant="body2" color="text.secondary">
              Start a new multi-agent project
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <TextField
            label="Project Name"
            placeholder="e.g. E-commerce Platform"
            required
            fullWidth
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit();
            }}
            autoFocus
            error={name.length > 0 && name.trim().length === 0}
            helperText={
              name.length > 0 && name.trim().length === 0
                ? 'Project name cannot be empty'
                : undefined
            }
          />
          <TextField
            label="Description"
            placeholder="Brief description of what this project is about..."
            multiline
            rows={3}
            fullWidth
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} variant="outlined" color="inherit" disabled={isPending}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!name.trim() || isPending}
          startIcon={isPending ? <CircularProgress size={16} /> : <AutoAwesomeIcon />}
        >
          {isPending ? 'Creating...' : 'Create Project'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
