'use client';

import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import TagIcon from '@mui/icons-material/Tag';
import ForumIcon from '@mui/icons-material/Forum';
import LockIcon from '@mui/icons-material/Lock';
import type { Channel } from '@/types';

interface ChannelSelectorProps {
  channels: Channel[];
  selected: string | null;
  onSelect: (channelId: string) => void;
}

function ChannelIcon({ type }: { type: string }) {
  switch (type) {
    case 'private':
      return <LockIcon sx={{ fontSize: 15 }} />;
    case 'general':
      return <ForumIcon sx={{ fontSize: 15 }} />;
    default:
      return <TagIcon sx={{ fontSize: 15 }} />;
  }
}

export default function ChannelSelector({
  channels,
  selected,
  onSelect,
}: ChannelSelectorProps) {
  return (
    <Box sx={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ px: 2, py: 1 }}>
        <Typography variant="overline" color="text.secondary" fontWeight={700} fontSize="0.65rem">
          Channels
        </Typography>
      </Box>
      <Divider />

      {channels.length === 0 ? (
        <Box sx={{ p: 2 }}>
          <Typography variant="body2" color="text.secondary" fontSize="0.8rem">
            No channels available.
          </Typography>
        </Box>
      ) : (
        <List sx={{ px: 1, py: 0.5, overflow: 'auto' }}>
          {channels.map((channel) => (
            <ListItem key={channel.id} disablePadding>
              <ListItemButton
                selected={channel.id === selected}
                onClick={() => onSelect(channel.id)}
                sx={{ py: 0.5, borderRadius: 2, mb: 0.25 }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 26,
                    color: channel.id === selected ? 'primary.main' : 'text.secondary',
                  }}
                >
                  <ChannelIcon type={channel.type} />
                </ListItemIcon>
                <ListItemText
                  primary={`# ${channel.name}`}
                  primaryTypographyProps={{
                    fontSize: '0.82rem',
                    noWrap: true,
                    fontWeight: channel.id === selected ? 600 : 400,
                    color: channel.id === selected ? 'primary.light' : 'text.primary',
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
