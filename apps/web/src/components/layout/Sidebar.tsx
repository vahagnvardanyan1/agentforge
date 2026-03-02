'use client';

import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import TagIcon from '@mui/icons-material/Tag';
import ForumIcon from '@mui/icons-material/Forum';
import LockIcon from '@mui/icons-material/Lock';
import type { Channel } from '@/types';

interface SidebarProps {
  channels: Channel[];
  selectedChannelId: string | null;
  onSelect: (channelId: string) => void;
}

function getChannelIcon(type: string) {
  switch (type) {
    case 'private':
      return <LockIcon sx={{ fontSize: 16 }} />;
    case 'general':
      return <ForumIcon sx={{ fontSize: 16 }} />;
    default:
      return <TagIcon sx={{ fontSize: 16 }} />;
  }
}

export default function Sidebar({ channels, selectedChannelId, onSelect }: SidebarProps) {
  return (
    <Box
      sx={{
        width: 250,
        flexShrink: 0,
        bgcolor: 'background.paper',
        borderRight: '1px solid rgba(148, 163, 184, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ px: 2, py: 1.5 }}>
        <Typography variant="overline" color="text.secondary" fontWeight={700}>
          Channels
        </Typography>
      </Box>
      <Divider />

      {channels.length === 0 ? (
        <Box sx={{ p: 2 }}>
          <Typography variant="body2" color="text.secondary">
            No channels yet.
          </Typography>
        </Box>
      ) : (
        <List sx={{ px: 1, py: 1, overflow: 'auto', flex: 1 }}>
          {channels.map((channel) => (
            <ListItem key={channel.id} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={channel.id === selectedChannelId}
                onClick={() => onSelect(channel.id)}
                sx={{
                  borderRadius: 2,
                  py: 0.75,
                  '&.Mui-selected': {
                    bgcolor: 'rgba(124, 58, 237, 0.15)',
                    '& .MuiListItemIcon-root': { color: 'primary.main' },
                    '& .MuiListItemText-primary': {
                      color: 'primary.light',
                      fontWeight: 600,
                    },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 28, color: 'text.secondary' }}>
                  {getChannelIcon(channel.type)}
                </ListItemIcon>
                <ListItemText
                  primary={channel.name}
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    noWrap: true,
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
}
