'use client';

import { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import AgentAvatar from './AgentAvatar';
import { useUpdateAgent } from '@/hooks/useAgents';
import type { Agent } from '@/types';

interface AgentConfigDialogProps {
  agent: Agent;
  open: boolean;
  onClose: () => void;
  onSave?: (agent: Agent) => void;
}

export default function AgentConfigDialog({
  agent,
  open,
  onClose,
  onSave,
}: AgentConfigDialogProps) {
  const [systemPrompt, setSystemPrompt] = useState(agent.systemPrompt);
  const { mutate: updateAgent, isPending } = useUpdateAgent();

  useEffect(() => {
    if (open) {
      setSystemPrompt(agent.systemPrompt);
    }
  }, [open, agent.systemPrompt]);

  const handleSave = () => {
    updateAgent(
      { id: agent.id, payload: { systemPrompt } },
      {
        onSuccess: (updated) => {
          onSave?.(updated);
          onClose();
        },
      },
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: { bgcolor: 'background.paper', backgroundImage: 'none' },
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <AgentAvatar role={agent.role} size={40} name={agent.name} />
          <Box>
            <Typography variant="h6">{agent.name}</Typography>
            <Typography variant="body2" color="text.secondary">
              Edit System Prompt
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          The system prompt defines how this agent behaves, its personality,
          expertise, and the instructions it follows during conversations.
        </Typography>
        <TextField
          label="System Prompt"
          multiline
          rows={14}
          fullWidth
          value={systemPrompt}
          onChange={(e) => setSystemPrompt(e.target.value)}
          variant="outlined"
          inputProps={{ style: { fontFamily: 'monospace', fontSize: 13 } }}
        />
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="outlined" color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={isPending || systemPrompt === agent.systemPrompt}
          startIcon={isPending ? <CircularProgress size={16} /> : null}
        >
          {isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
