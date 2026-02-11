import { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Slider,
  Switch,
  Button,
  ToggleButtonGroup,
  ToggleButton,
  Snackbar,
  Alert as MuiAlert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Divider,
} from '@mui/material';
import { RotateCcw, Gauge, Timer, Shield, Activity, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

import { useSettingsStore } from '../store/settingsStore';
import { useAlertStore } from '../store/alertStore';
import { useStreamingStore } from '../store/streamingStore';
import { SensitivityLevel, SENSITIVITY_THRESHOLDS } from '../types';
import WebhookLogs from '../components/alerts/WebhookLogs';

export default function Settings() {
  const settings = useSettingsStore();
  const resetAlerts = useAlertStore((s) => s.resetAlerts);
  const resetStream = useStreamingStore((s) => s.reset);
  const [resetDialog, setResetDialog] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string }>({ open: false, message: '' });

  const handleReset = () => {
    settings.resetSettings();
    resetAlerts();
    resetStream();
    setResetDialog(false);
    setSnackbar({ open: true, message: 'Demo data reset successfully' });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Box className="space-y-4">
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>Settings</Typography>
          <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
            Configure detection parameters and demo controls
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {/* Sensitivity */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Box className="flex items-center gap-2 mb-3">
                <Gauge size={18} className="text-blue-400" />
                <Typography variant="h6" sx={{ fontSize: '0.95rem' }}>Sensitivity</Typography>
              </Box>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', mb: 2 }}>
                Controls the anomaly score threshold for alert generation.
              </Typography>
              <ToggleButtonGroup
                value={settings.sensitivity}
                exclusive
                onChange={(_, v) => v && settings.updateSensitivity(v as SensitivityLevel)}
                fullWidth
                size="small"
              >
                <ToggleButton value="low" sx={{ fontSize: '0.8rem' }}>
                  Low (Threshold: {SENSITIVITY_THRESHOLDS.low})
                </ToggleButton>
                <ToggleButton value="medium" sx={{ fontSize: '0.8rem' }}>
                  Medium ({SENSITIVITY_THRESHOLDS.medium})
                </ToggleButton>
                <ToggleButton value="high" sx={{ fontSize: '0.8rem' }}>
                  High ({SENSITIVITY_THRESHOLDS.high})
                </ToggleButton>
              </ToggleButtonGroup>
            </Paper>
          </Grid>

          {/* Streaming interval */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Box className="flex items-center gap-2 mb-3">
                <Zap size={18} className="text-amber-400" />
                <Typography variant="h6" sx={{ fontSize: '0.95rem' }}>Streaming Speed</Typography>
              </Box>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', mb: 2 }}>
                Interval between tick replays: {settings.streamingInterval}ms
              </Typography>
              <Slider
                value={settings.streamingInterval}
                onChange={(_, v) => settings.updateStreamingInterval(v as number)}
                min={200}
                max={2000}
                step={100}
                marks={[
                  { value: 200, label: 'Fast' },
                  { value: 800, label: 'Normal' },
                  { value: 2000, label: 'Slow' },
                ]}
                sx={{ color: '#f59e0b' }}
              />
            </Paper>
          </Grid>

          {/* Baseline window */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Box className="flex items-center gap-2 mb-3">
                <Timer size={18} className="text-purple-400" />
                <Typography variant="h6" sx={{ fontSize: '0.95rem' }}>Baseline Window</Typography>
              </Box>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', mb: 2 }}>
                Rolling window for computing normal behavior: {settings.baselineWindow} minutes
              </Typography>
              <Slider
                value={settings.baselineWindow}
                onChange={(_, v) => settings.updateBaselineWindow(v as number)}
                min={15}
                max={120}
                step={5}
                marks={[
                  { value: 15, label: '15m' },
                  { value: 60, label: '60m' },
                  { value: 120, label: '120m' },
                ]}
                sx={{ color: '#8b5cf6' }}
              />
            </Paper>
          </Grid>

          {/* Detection window */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Box className="flex items-center gap-2 mb-3">
                <Activity size={18} className="text-green-400" />
                <Typography variant="h6" sx={{ fontSize: '0.95rem' }}>Detection Window</Typography>
              </Box>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', mb: 2 }}>
                Recent window to evaluate: {settings.detectionWindow} minutes
              </Typography>
              <Slider
                value={settings.detectionWindow}
                onChange={(_, v) => settings.updateDetectionWindow(v as number)}
                min={5}
                max={30}
                step={1}
                marks={[
                  { value: 5, label: '5m' },
                  { value: 10, label: '10m' },
                  { value: 30, label: '30m' },
                ]}
                sx={{ color: '#22c55e' }}
              />
            </Paper>
          </Grid>

          {/* Z-score cap */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontSize: '0.95rem', mb: 1 }}>Z-Score Cap (Winsorize)</Typography>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', mb: 2 }}>
                Maximum z-score before capping: {settings.zScoreCap}
              </Typography>
              <Slider
                value={settings.zScoreCap}
                onChange={(_, v) => settings.updateZScoreCap(v as number)}
                min={3}
                max={10}
                step={0.5}
                marks={[
                  { value: 3, label: '3' },
                  { value: 6, label: '6' },
                  { value: 10, label: '10' },
                ]}
              />
            </Paper>
          </Grid>

          {/* Peer filter */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Box className="flex items-center gap-2 mb-1">
                <Shield size={18} className="text-green-400" />
                <Typography variant="h6" sx={{ fontSize: '0.95rem' }}>Peer Filter</Typography>
              </Box>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', mb: 2 }}>
                Reduces false positives by comparing against peer group returns.
              </Typography>
              <Box className="flex items-center gap-2">
                <Switch
                  checked={settings.peerFilterEnabled}
                  onChange={() => settings.togglePeerFilter()}
                  color="success"
                />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {settings.peerFilterEnabled ? 'Enabled' : 'Disabled'}
                </Typography>
              </Box>
            </Paper>
          </Grid>

          {/* Data mode + Reset */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontSize: '0.95rem', mb: 1 }}>Demo Controls</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box className="flex flex-wrap items-center justify-between gap-3">
                <Box>
                  <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                    Data mode: <strong>Realistic simulation</strong>
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                    8 BSE instruments, 1-day minute-level ticks, 3 injected anomaly events
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  startIcon={<RotateCcw size={16} />}
                  onClick={() => setResetDialog(true)}
                >
                  Reset Demo Data
                </Button>
              </Box>
            </Paper>
          </Grid>

          {/* Webhook logs */}
          <Grid item xs={12}>
            <WebhookLogs />
          </Grid>
        </Grid>

        {/* Reset confirmation dialog */}
        <Dialog open={resetDialog} onClose={() => setResetDialog(false)} PaperProps={{ sx: { bgcolor: 'background.paper' } }}>
          <DialogTitle>Reset Demo Data?</DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ fontSize: '0.85rem' }}>
              This will clear all alerts, analyst notes, webhook logs, and regenerate market data.
              Settings will be restored to defaults.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setResetDialog(false)} color="inherit" size="small">Cancel</Button>
            <Button onClick={handleReset} color="error" variant="contained" size="small">Reset</Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={() => setSnackbar({ open: false, message: '' })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <MuiAlert severity="success" variant="filled" sx={{ fontSize: '0.8rem' }}>
            {snackbar.message}
          </MuiAlert>
        </Snackbar>
      </Box>
    </motion.div>
  );
}
