import { useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  ToggleButtonGroup,
  ToggleButton,
  Select,
  MenuItem,
  IconButton,
  Tooltip,
  Chip,
} from '@mui/material';
import { Play, Pause, SkipForward, AlertTriangle, Monitor, TrendingUp, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

import { useStreamingStore } from '../store/streamingStore';
import { useAlertStore } from '../store/alertStore';
import { useSettingsStore } from '../store/settingsStore';
import { SYMBOLS } from '../types';
import KpiCard from '../components/common/KpiCard';
import SeverityChip from '../components/common/SeverityChip';
import DemoTips from '../components/common/DemoTips';
import PriceVolumeChart from '../components/charts/PriceVolumeChart';

export default function Dashboard() {
  const navigate = useNavigate();
  const {
    initialize,
    isPlaying,
    play,
    pause,
    step,
    selectedSymbol,
    setSelectedSymbol,
    timeWindow,
    setTimeWindow,
    getVisibleTicks,
  } = useStreamingStore();
  const { alerts } = useAlertStore();
  const { sensitivity, updateSensitivity, peerFilterEnabled } = useSettingsStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  const visibleTicks = getVisibleTicks();
  const todayAlerts = alerts.filter((a) => a.status !== 'closed');
  const highestScore = alerts.length > 0 ? Math.max(...alerts.map((a) => a.anomalyScore)) : 0;
  const topAlerts = [...alerts].filter((a) => a.status === 'new').slice(0, 5);

  return (
    <Box className="space-y-4">
      {/* Header */}
      <Box className="flex flex-wrap items-center justify-between gap-3">
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Market Monitoring
          </Typography>
          <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
            Real-time anomaly detection across BSE instruments
          </Typography>
        </Box>
        <DemoTips />
      </Box>

      {/* Controls Row */}
      <Paper sx={{ p: 1.5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
        {/* Streaming controls */}
        <Box className="flex items-center gap-1">
          <Tooltip title={isPlaying ? 'Pause' : 'Play'}>
            <IconButton
              onClick={isPlaying ? pause : play}
              size="small"
              sx={{
                bgcolor: isPlaying ? 'rgba(239,68,68,0.12)' : 'rgba(34,197,94,0.12)',
                color: isPlaying ? '#ef4444' : '#22c55e',
                '&:hover': { bgcolor: isPlaying ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)' },
              }}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Step forward">
            <IconButton onClick={step} size="small" disabled={isPlaying} sx={{ color: 'text.secondary' }}>
              <SkipForward size={18} />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Symbol selector */}
        <Select
          value={selectedSymbol}
          onChange={(e) => setSelectedSymbol(e.target.value)}
          size="small"
          sx={{ minWidth: 140, fontSize: '0.8rem', height: 34 }}
        >
          <MenuItem value="ALL">All Symbols</MenuItem>
          {SYMBOLS.map((s) => (
            <MenuItem key={s.symbol} value={s.symbol}>
              {s.symbol}
            </MenuItem>
          ))}
        </Select>

        {/* Time window */}
        <ToggleButtonGroup
          value={timeWindow}
          exclusive
          onChange={(_, v) => v && setTimeWindow(v)}
          size="small"
        >
          <ToggleButton value="30m" sx={{ fontSize: '0.7rem', py: 0.5, px: 1.5 }}>30m</ToggleButton>
          <ToggleButton value="2h" sx={{ fontSize: '0.7rem', py: 0.5, px: 1.5 }}>2h</ToggleButton>
          <ToggleButton value="1d" sx={{ fontSize: '0.7rem', py: 0.5, px: 1.5 }}>1d</ToggleButton>
        </ToggleButtonGroup>

        {/* Sensitivity */}
        <ToggleButtonGroup
          value={sensitivity}
          exclusive
          onChange={(_, v) => v && updateSensitivity(v)}
          size="small"
        >
          <ToggleButton value="low" sx={{ fontSize: '0.7rem', py: 0.5, px: 1.5 }}>Low</ToggleButton>
          <ToggleButton value="medium" sx={{ fontSize: '0.7rem', py: 0.5, px: 1.5 }}>Med</ToggleButton>
          <ToggleButton value="high" sx={{ fontSize: '0.7rem', py: 0.5, px: 1.5 }}>High</ToggleButton>
        </ToggleButtonGroup>
      </Paper>

      {/* KPI Cards */}
      <Grid container spacing={2}>
        <Grid item xs={6} md={3}>
          <KpiCard
            title="Active Alerts"
            value={todayAlerts.length}
            subtitle="Unresolved"
            icon={AlertTriangle}
            color="#ef4444"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <KpiCard
            title="Symbols Monitored"
            value={SYMBOLS.length}
            subtitle="BSE instruments"
            icon={Monitor}
            color="#3b82f6"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <KpiCard
            title="Highest Score"
            value={highestScore > 0 ? highestScore.toFixed(1) : '--'}
            subtitle="Current window"
            icon={TrendingUp}
            color="#f59e0b"
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <KpiCard
            title="Peer Filter"
            value={peerFilterEnabled ? 'ON' : 'OFF'}
            subtitle="False-positive reducer"
            icon={Shield}
            color="#22c55e"
          />
        </Grid>
      </Grid>

      {/* Main Content: Chart + Top Alerts */}
      <Grid container spacing={2}>
        <Grid item xs={12} lg={8}>
          <PriceVolumeChart ticks={visibleTicks} symbol={selectedSymbol} />
        </Grid>
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 2, height: '100%', minHeight: 400 }}>
            <Typography variant="subtitle2" sx={{ color: 'text.secondary', fontSize: '0.75rem', mb: 2 }}>
              TOP ACTIVE ALERTS
            </Typography>
            {topAlerts.length === 0 ? (
              <Box className="flex flex-col items-center justify-center h-64 opacity-50">
                <AlertTriangle size={32} className="mb-2" />
                <Typography variant="body2">No active alerts</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Start streaming to detect anomalies
                </Typography>
              </Box>
            ) : (
              <Box className="space-y-2">
                {topAlerts.map((alert, i) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Paper
                      onClick={() => navigate(`/alerts/${alert.id}`)}
                      sx={{
                        p: 1.5,
                        cursor: 'pointer',
                        bgcolor: 'rgba(255,255,255,0.02)',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' },
                        transition: 'background 0.15s',
                      }}
                    >
                      <Box className="flex items-center justify-between mb-1">
                        <Box className="flex items-center gap-2">
                          <Chip label={alert.symbol} size="small" sx={{ fontWeight: 600, fontSize: '0.7rem', height: 22 }} />
                          <SeverityChip severity={alert.severity} />
                        </Box>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.65rem' }}>
                          {format(new Date(alert.timestamp), 'HH:mm')}
                        </Typography>
                      </Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                        {alert.type} &middot; Score: {alert.anomalyScore}
                      </Typography>
                    </Paper>
                  </motion.div>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
