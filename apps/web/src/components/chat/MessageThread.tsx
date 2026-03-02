'use client';

import { useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import MessageBubble from './MessageBubble';
import type { Message } from '@/types';

interface MessageThreadProps {
  messages: Message[];
  thinkingAgents: Set<string>;
  agentNames?: Record<string, string>;
}

function ThinkingIndicator({ agentName }: { agentName: string }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 2,
        py: 0.75,
      }}
    >
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          bgcolor: 'rgba(245, 158, 11, 0.1)',
          border: '1px dashed rgba(245, 158, 11, 0.4)',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'spin 2s linear infinite',
          '@keyframes spin': {
            from: { borderColor: 'rgba(245, 158, 11, 0.4)' },
            '50%': { borderColor: 'rgba(6, 182, 212, 0.4)' },
            to: { borderColor: 'rgba(245, 158, 11, 0.4)' },
          },
        }}
      >
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: 'warning.main',
            animation: 'pulse 1s ease-in-out infinite',
            '@keyframes pulse': {
              '0%, 100%': { opacity: 1 },
              '50%': { opacity: 0.3 },
            },
          }}
        />
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="body2" color="text.secondary">
          <Typography component="span" variant="body2" fontWeight={700} color="warning.main">
            {agentName}
          </Typography>{' '}
          is thinking
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.4 }}>
          {[0, 1, 2].map((i) => (
            <Box
              key={i}
              sx={{
                width: 4,
                height: 4,
                borderRadius: '50%',
                bgcolor: 'text.secondary',
                animation: 'dot 1.2s ease-in-out infinite',
                animationDelay: `${i * 0.2}s`,
                '@keyframes dot': {
                  '0%, 80%, 100%': { transform: 'scale(0.6)', opacity: 0.4 },
                  '40%': { transform: 'scale(1)', opacity: 1 },
                },
              }}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
}

export default function MessageThread({
  messages,
  thinkingAgents,
  agentNames = {},
}: MessageThreadProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, thinkingAgents.size]);

  if (messages.length === 0 && thinkingAgents.size === 0) {
    return (
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 2,
          p: 4,
          color: 'text.secondary',
        }}
      >
        <Typography variant="h6" color="text.secondary">
          No messages yet
        </Typography>
        <Typography variant="body2" color="text.secondary" textAlign="center">
          Type a goal below to start the agents working on your project.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ flex: 1, overflow: 'auto', py: 1 }}>
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}

      {Array.from(thinkingAgents).map((agentId) => (
        <ThinkingIndicator
          key={agentId}
          agentName={agentNames[agentId] ?? 'Agent'}
        />
      ))}

      <div ref={bottomRef} />
    </Box>
  );
}
