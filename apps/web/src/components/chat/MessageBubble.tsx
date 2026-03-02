'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import AgentAvatar from '@/components/agents/AgentAvatar';
import StatusBadge from '@/components/common/StatusBadge';
import type { Message } from '@/types';

interface MessageBubbleProps {
  message: Message;
}

const roleLabels: Record<string, string> = {
  PRODUCT_MANAGER: 'PM',
  FRONTEND_ENGINEER: 'FE',
  QA_ENGINEER: 'QA',
  DEVOPS_ENGINEER: 'DevOps',
};

function formatTime(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function renderContent(content: string): React.ReactNode {
  // Parse and render code blocks denoted by triple backticks
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const inner = part.slice(3, -3);
          const newlineIdx = inner.indexOf('\n');
          const lang = newlineIdx !== -1 ? inner.slice(0, newlineIdx).trim() : '';
          const code = newlineIdx !== -1 ? inner.slice(newlineIdx + 1) : inner;
          return (
            <Box
              key={idx}
              component="pre"
              sx={{
                bgcolor: 'rgba(0,0,0,0.35)',
                borderRadius: 2,
                p: 2,
                my: 1,
                overflow: 'auto',
                fontSize: '0.8rem',
                fontFamily: 'monospace',
                border: '1px solid rgba(148,163,184,0.1)',
                '& code': { fontFamily: 'inherit' },
              }}
            >
              {lang && (
                <Typography
                  component="span"
                  sx={{
                    display: 'block',
                    fontSize: '0.65rem',
                    color: 'secondary.main',
                    mb: 0.5,
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                  }}
                >
                  {lang}
                </Typography>
              )}
              <code>{code}</code>
            </Box>
          );
        }

        // Highlight @mentions
        const mentionParts = part.split(/(@\w+)/g);
        return (
          <span key={idx}>
            {mentionParts.map((mp, mi) =>
              mp.startsWith('@') ? (
                <Typography
                  key={mi}
                  component="span"
                  sx={{ fontWeight: 700, color: 'secondary.main' }}
                >
                  {mp}
                </Typography>
              ) : (
                <span key={mi}>{mp}</span>
              ),
            )}
          </span>
        );
      })}
    </>
  );
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const { sender, type, content, createdAt } = message;

  if (type === 'user_goal') {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', px: 2, py: 0.75 }}>
        <Box sx={{ maxWidth: '70%' }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'baseline', gap: 1, mb: 0.25 }}>
            <Typography variant="caption" color="text.secondary">
              {formatTime(createdAt)}
            </Typography>
            <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#A78BFA' }}>
              You
            </Typography>
          </Box>
          <Paper
            sx={{
              p: 1.5,
              bgcolor: 'rgba(124, 58, 237, 0.15)',
              border: '1px solid rgba(124, 58, 237, 0.3)',
              borderRadius: '16px 4px 16px 16px',
              opacity: message.isOptimistic ? 0.75 : 1,
              transition: 'opacity 0.3s',
            }}
          >
            <Typography variant="body2" sx={{ lineHeight: 1.6, wordBreak: 'break-word', color: '#E9D5FF' }}>
              {content}
            </Typography>
          </Paper>
          {message.isOptimistic && (
            <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.65rem', display: 'flex', justifyContent: 'flex-end', mt: 0.25 }}>
              Sending...
            </Typography>
          )}
        </Box>
      </Box>
    );
  }

  if (type === 'system') {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          py: 1,
          px: 2,
        }}
      >
        <Chip
          label={content}
          size="small"
          variant="outlined"
          sx={{ fontSize: '0.7rem', color: 'text.secondary', borderColor: 'divider' }}
        />
      </Box>
    );
  }

  if (type === 'task_update') {
    let parsedMeta: Record<string, unknown> | null = null;
    try {
      parsedMeta = message.metadata ? JSON.parse(message.metadata) : null;
    } catch {
      // ignore
    }

    return (
      <Box sx={{ px: 2, py: 0.5 }}>
        <Paper
          variant="outlined"
          sx={{
            p: 1.5,
            bgcolor: 'rgba(16, 185, 129, 0.06)',
            borderColor: 'rgba(16, 185, 129, 0.3)',
            borderRadius: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Typography variant="caption" color="success.main" fontWeight={700}>
              TASK UPDATE
            </Typography>
            {parsedMeta?.status != null && (
              <StatusBadge status={String(parsedMeta.status)} type="task" />
            )}
          </Box>
          <Typography variant="body2">{content}</Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.5,
        px: 2,
        py: 0.75,
        '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' },
      }}
    >
      {sender ? (
        <AgentAvatar role={sender.role} size={36} name={sender.name} />
      ) : (
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            bgcolor: 'rgba(148,163,184,0.15)',
            flexShrink: 0,
          }}
        />
      )}

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 0.25 }}>
          {sender && (
            <>
              <Typography variant="subtitle2" fontWeight={700}>
                {sender.name}
              </Typography>
              <Chip
                label={roleLabels[sender.role] ?? sender.role}
                size="small"
                sx={{
                  height: 18,
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  bgcolor: 'rgba(124, 58, 237, 0.15)',
                  color: 'primary.light',
                  borderRadius: 1,
                }}
              />
            </>
          )}
          <Typography variant="caption" color="text.secondary">
            {formatTime(createdAt)}
          </Typography>
        </Box>

        <Typography
          variant="body2"
          sx={{ lineHeight: 1.6, wordBreak: 'break-word' }}
        >
          {renderContent(content)}
        </Typography>
      </Box>
    </Box>
  );
}
