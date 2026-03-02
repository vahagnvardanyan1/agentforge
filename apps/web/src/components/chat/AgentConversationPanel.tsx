'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import SendIcon from '@mui/icons-material/Send';
import WifiIcon from '@mui/icons-material/Wifi';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import { useQuery } from '@tanstack/react-query';
import { getMessages } from '@/lib/api';
import { useSendGoal } from '@/hooks/useProject';
import { useSocket } from '@/hooks/useSocket';
import useAgentStore from '@/stores/agentStore';
import MessageThread from './MessageThread';
import ActivityFeed from './ActivityFeed';
import type { Message } from '@/types';

interface AgentConversationPanelProps {
  channelId: string | null;
  projectId: string;
  agentNames?: Record<string, string>;
}

export default function AgentConversationPanel({
  channelId,
  projectId,
  agentNames = {},
}: AgentConversationPanelProps) {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const { connected } = useSocket(projectId);

  const storeMessages = useAgentStore((state) => state.messages);
  const setMessages = useAgentStore((state) => state.setMessages);
  const thinkingAgents = useAgentStore((state) => state.thinkingAgents);
  const events = useAgentStore((state) => state.events);
  const addMessage = useAgentStore((state) => state.addMessage);
  const addEvent = useAgentStore((state) => state.addEvent);

  const { data: fetchedMessages, isLoading } = useQuery({
    queryKey: ['messages', channelId],
    queryFn: () => getMessages(channelId!),
    enabled: !!channelId,
    staleTime: 5_000,
  });

  useEffect(() => {
    if (fetchedMessages) {
      setMessages(fetchedMessages);
    }
  }, [fetchedMessages, setMessages]);

  const { mutate: sendGoal, isPending: isSending } = useSendGoal();

  const handleSend = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed || isSending || !channelId) return;

    // Show user message immediately (optimistic)
    const optimisticMsg: Message = {
      id: `optimistic-${Date.now()}`,
      content: trimmed,
      type: 'user_goal',
      senderId: 'user',
      channelId,
      createdAt: new Date().toISOString(),
      isOptimistic: true,
    };
    addMessage(optimisticMsg);

    addEvent({
      type: 'user_goal',
      details: trimmed,
      timestamp: new Date().toISOString(),
    });

    setInput('');
    sendGoal({ projectId, goal: trimmed });
  }, [input, isSending, projectId, channelId, sendGoal, addMessage, addEvent]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const channelMessages = channelId
    ? storeMessages.filter((m) => m.channelId === channelId)
    : storeMessages;

  const hasActivity = thinkingAgents.size > 0;

  if (!channelId) {
    return (
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 2,
          color: 'text.secondary',
        }}
      >
        <Typography variant="h6">Select a channel</Typography>
        <Typography variant="body2">Choose a channel from the sidebar to start.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: 'background.default' }}>
      {/* Disconnected banner */}
      {!connected && (
        <Box
          sx={{
            px: 2,
            py: 0.5,
            bgcolor: 'rgba(239,68,68,0.1)',
            borderBottom: '1px solid rgba(239,68,68,0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <WifiOffIcon sx={{ fontSize: 14, color: '#EF4444' }} />
          <Typography variant="caption" sx={{ color: '#EF4444' }}>
            Disconnected — reconnecting...
          </Typography>
        </Box>
      )}

      {/* Message thread */}
      {isLoading ? (
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircularProgress size={32} />
        </Box>
      ) : (
        <MessageThread
          messages={channelMessages}
          thinkingAgents={thinkingAgents}
          agentNames={agentNames}
        />
      )}

      {/* Live activity feed */}
      <ActivityFeed events={events} hasActivity={hasActivity} />

      {/* Input */}
      <Box
        sx={{
          px: 2,
          py: 1.5,
          borderTop: '1px solid rgba(148, 163, 184, 0.08)',
          bgcolor: 'background.paper',
        }}
      >
        {thinkingAgents.size > 0 && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1 }}>
            <CircularProgress size={10} thickness={5} sx={{ color: '#7C3AED' }} />
            <Typography variant="caption" sx={{ color: '#A78BFA', fontSize: '0.7rem' }}>
              {thinkingAgents.size === 1 ? 'Agent is working...' : `${thinkingAgents.size} agents working...`}
            </Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-end' }}>
          <TextField
            inputRef={inputRef}
            fullWidth
            multiline
            maxRows={5}
            placeholder="Describe what you want to build... (Enter to send)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            size="small"
            disabled={isSending}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
          />

          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
            <Tooltip title={connected ? 'Connected' : 'Disconnected'}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {connected
                  ? <WifiIcon sx={{ fontSize: 12, color: '#10B981' }} />
                  : <WifiOffIcon sx={{ fontSize: 12, color: '#EF4444' }} />
                }
              </Box>
            </Tooltip>
            <Tooltip title="Send (Enter)">
              <span>
                <IconButton
                  color="primary"
                  onClick={handleSend}
                  disabled={!input.trim() || isSending}
                  sx={{
                    bgcolor: 'primary.main',
                    color: '#fff',
                    '&:hover': { bgcolor: 'primary.dark' },
                    '&:disabled': { bgcolor: 'rgba(124,58,237,0.3)', color: 'rgba(255,255,255,0.4)' },
                    width: 40,
                    height: 40,
                  }}
                >
                  {isSending ? (
                    <CircularProgress size={18} sx={{ color: '#fff' }} />
                  ) : (
                    <SendIcon fontSize="small" />
                  )}
                </IconButton>
              </span>
            </Tooltip>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5, alignItems: 'center' }}>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.65rem' }}>
            Shift+Enter for new line
          </Typography>
          <Typography variant="caption" sx={{ color: connected ? '#10B981' : '#EF4444', fontSize: '0.65rem' }}>
            {connected ? '● Live' : '○ Offline'}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
