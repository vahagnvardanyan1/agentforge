'use client';

import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import type { AgentEvent } from '@/types';

const EVENT_CONFIG: Record<string, { icon: string; color: string; label: string }> = {
  user_goal:      { icon: '🎯', color: '#7C3AED', label: 'You' },
  agent_thinking: { icon: '🤔', color: '#94A3B8', label: 'Thinking' },
  agent_done:     { icon: '✓',  color: '#64748B', label: 'Done' },
  tool_call:      { icon: '🔧', color: '#3B82F6', label: 'Tool' },
  task_created:   { icon: '✅', color: '#10B981', label: 'Created' },
  task_updated:   { icon: '🔄', color: '#F59E0B', label: 'Updated' },
};

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function EventRow({ event }: { event: AgentEvent }) {
  const cfg = EVENT_CONFIG[event.type] ?? { icon: '●', color: '#94A3B8', label: event.type };
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1.5,
        py: 0.5,
        borderRadius: 1,
        '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' },
        minWidth: 0,
      }}
    >
      <Typography sx={{ fontSize: '0.8rem', lineHeight: 1, flexShrink: 0 }}>{cfg.icon}</Typography>

      {event.agentName && (
        <Typography
          variant="caption"
          sx={{
            color: cfg.color,
            fontWeight: 700,
            flexShrink: 0,
            fontSize: '0.7rem',
          }}
        >
          {event.agentName.replace(' Engineer', ' Eng').replace('Product Manager', 'PM')}
        </Typography>
      )}

      <Typography
        variant="caption"
        sx={{
          color: 'text.secondary',
          flex: 1,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          fontSize: '0.72rem',
        }}
      >
        {event.details}
      </Typography>

      <Typography
        variant="caption"
        sx={{ color: 'text.disabled', fontSize: '0.65rem', flexShrink: 0, fontFamily: 'monospace' }}
      >
        {formatTime(event.timestamp)}
      </Typography>
    </Box>
  );
}

interface ActivityFeedProps {
  events: AgentEvent[];
  hasActivity: boolean;
}

export default function ActivityFeed({ events, hasActivity }: ActivityFeedProps) {
  const [expanded, setExpanded] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-expand when new activity starts
  useEffect(() => {
    if (hasActivity) setExpanded(true);
  }, [hasActivity]);

  // Auto-scroll to newest event
  useEffect(() => {
    if (expanded) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [events, expanded]);

  if (events.length === 0) return null;

  return (
    <Box
      sx={{
        borderTop: '1px solid rgba(148, 163, 184, 0.08)',
        bgcolor: 'rgba(0,0,0,0.2)',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: 1.5,
          py: 0.5,
          cursor: 'pointer',
          userSelect: 'none',
        }}
        onClick={() => setExpanded((v) => !v)}
      >
        <Box
          sx={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            bgcolor: hasActivity ? '#10B981' : '#64748B',
            boxShadow: hasActivity ? '0 0 6px #10B981' : 'none',
            mr: 1,
            flexShrink: 0,
            transition: 'all 0.3s',
          }}
        />
        <Typography
          variant="caption"
          sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.68rem', letterSpacing: 1, textTransform: 'uppercase', flex: 1 }}
        >
          Live Activity
        </Typography>
        <Chip
          label={events.length}
          size="small"
          sx={{ height: 16, fontSize: '0.6rem', bgcolor: 'rgba(124,58,237,0.2)', color: '#A78BFA', mr: 0.5, '& .MuiChip-label': { px: 0.75 } }}
        />
        <IconButton size="small" sx={{ p: 0.25, color: 'text.disabled' }}>
          {expanded ? <ExpandLessIcon sx={{ fontSize: 14 }} /> : <ExpandMoreIcon sx={{ fontSize: 14 }} />}
        </IconButton>
      </Box>

      {/* Events list */}
      <Collapse in={expanded}>
        <Box
          sx={{
            maxHeight: 160,
            overflowY: 'auto',
            pb: 0.5,
            '&::-webkit-scrollbar': { width: 3 },
            '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(148,163,184,0.2)', borderRadius: 2 },
          }}
        >
          {events.map((event) => (
            <EventRow key={event.id} event={event} />
          ))}
          <div ref={bottomRef} />
        </Box>
      </Collapse>
    </Box>
  );
}
