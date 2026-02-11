import { AppBar, Toolbar, Typography, Box, Chip, IconButton } from '@mui/material';
import { Menu, Circle } from 'lucide-react';
import { useStreamingStore } from '../../store/streamingStore';
import { format } from 'date-fns';
import { DRAWER_WIDTH } from './Sidebar';

interface TopBarProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export default function TopBar({ sidebarOpen, onToggleSidebar }: TopBarProps) {
  const { isPlaying, currentTimestamp } = useStreamingStore();

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        bgcolor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
        ml: sidebarOpen ? `${DRAWER_WIDTH}px` : 0,
        width: sidebarOpen ? `calc(100% - ${DRAWER_WIDTH}px)` : '100%',
        transition: 'margin 0.2s, width 0.2s',
      }}
    >
      <Toolbar sx={{ minHeight: '56px !important', gap: 2 }}>
        <IconButton onClick={onToggleSidebar} size="small" sx={{ color: 'text.secondary' }}>
          <Menu size={20} />
        </IconButton>

        <Box className="flex items-center gap-3 flex-1">
          <Chip
            icon={<Circle size={8} fill={isPlaying ? '#22c55e' : '#94a3b8'} stroke="none" />}
            label={isPlaying ? 'Streaming' : 'Paused'}
            size="small"
            variant="outlined"
            sx={{
              borderColor: isPlaying ? 'success.main' : 'text.secondary',
              color: isPlaying ? 'success.main' : 'text.secondary',
              fontSize: '0.75rem',
              height: 26,
            }}
          />
        </Box>

        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
          Last Updated:{' '}
          <Box component="span" sx={{ color: 'text.primary', fontWeight: 500 }}>
            {currentTimestamp ? format(new Date(currentTimestamp), 'HH:mm:ss') : '--:--:--'}
          </Box>
        </Typography>
      </Toolbar>
    </AppBar>
  );
}
