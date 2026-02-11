import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Grid,
  Paper,
  Snackbar,
  Alert as MuiAlert,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import { ArrowLeft, FileDown, Send, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

import { useAlertStore } from '../store/alertStore';
import AlertSummaryCard from '../components/alerts/AlertSummaryCard';
import ReasonPanel from '../components/alerts/ReasonPanel';
import ComparisonTiles from '../components/alerts/ComparisonTiles';
import PeerComparison from '../components/alerts/PeerComparison';
import PersonaToggle from '../components/common/PersonaToggle';
import WebhookLogs from '../components/alerts/WebhookLogs';
import AnalystNotes from '../components/alerts/AnalystNotes';

export default function AlertDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { alerts, updateStatus, updateNotes, sendWebhook } = useAlertStore();
  const [persona, setPersona] = useState<'business' | 'tech'>('business');
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string }>({ open: false, message: '' });
  const [notesOpen, setNotesOpen] = useState(false);

  const alert = alerts.find((a) => a.id === id);

  if (!alert) {
    return (
      <Box className="flex flex-col items-center justify-center h-64">
        <Typography variant="h6">Alert not found</Typography>
        <Button onClick={() => navigate('/alerts')} sx={{ mt: 2 }}>Back to Alerts</Button>
      </Box>
    );
  }

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(alert, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${alert.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSnackbar({ open: true, message: 'Alert JSON exported' });
  };

  const handleWebhook = () => {
    sendWebhook(alert.id);
    setSnackbar({ open: true, message: 'Webhook sent (simulated)' });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Box className="space-y-3">
        {/* Top nav */}
        <Box className="flex flex-wrap items-center justify-between gap-2">
          <Button
            startIcon={<ArrowLeft size={16} />}
            onClick={() => navigate('/alerts')}
            size="small"
            color="inherit"
            sx={{ fontSize: '0.8rem' }}
          >
            Back to Alerts
          </Button>
          <Box className="flex items-center gap-2">
            <PersonaToggle value={persona} onChange={setPersona} />
          </Box>
        </Box>

        {/* Summary */}
        <AlertSummaryCard alert={alert} />

        {/* Persona-specific content */}
        {persona === 'business' ? (
          <BusinessView alert={alert} />
        ) : (
          <TechView alert={alert} />
        )}

        {/* Explainability */}
        <ReasonPanel alert={alert} />

        {/* Comparison */}
        <ComparisonTiles alert={alert} />

        {/* Peer Comparison */}
        <PeerComparison alert={alert} />

        {/* Actions */}
        <Paper sx={{ p: 2.5 }}>
          <Typography variant="subtitle2" sx={{ color: 'text.secondary', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: 0.5, mb: 2 }}>
            Actions
          </Typography>
          <Box className="flex flex-wrap gap-2">
            <Button variant="outlined" size="small" startIcon={<FileDown size={16} />} onClick={handleExport}>
              Export JSON
            </Button>
            <Button variant="outlined" size="small" startIcon={<Send size={16} />} onClick={handleWebhook}>
              Send to Webhook
            </Button>
            {alert.status === 'new' && (
              <Button
                variant="outlined"
                size="small"
                color="warning"
                startIcon={<CheckCircle size={16} />}
                onClick={() => {
                  updateStatus(alert.id, 'acknowledged');
                  setSnackbar({ open: true, message: 'Alert acknowledged' });
                }}
              >
                Acknowledge
              </Button>
            )}
            {alert.status !== 'closed' && (
              <Button
                variant="outlined"
                size="small"
                color="inherit"
                startIcon={<XCircle size={16} />}
                onClick={() => {
                  updateStatus(alert.id, 'closed');
                  setSnackbar({ open: true, message: 'Alert closed' });
                }}
              >
                Close
              </Button>
            )}
            <Button variant="outlined" size="small" onClick={() => setNotesOpen(true)}>
              {alert.analystNotes ? 'Edit Notes' : 'Add Notes'}
            </Button>
          </Box>
          {alert.analystNotes && (
            <Box sx={{ mt: 2, p: 1.5, borderRadius: 1, bgcolor: 'rgba(255,255,255,0.02)' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.65rem' }}>ANALYST NOTES</Typography>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', mt: 0.5, whiteSpace: 'pre-wrap' }}>
                {alert.analystNotes}
              </Typography>
            </Box>
          )}
        </Paper>

        {/* Webhook Logs */}
        <WebhookLogs />

        {/* Notes dialog */}
        <AnalystNotes
          open={notesOpen}
          onClose={() => setNotesOpen(false)}
          alertId={alert.id}
          currentNotes={alert.analystNotes}
          onSave={(notes) => updateNotes(alert.id, notes)}
        />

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

// ── Business View ──
function BusinessView({ alert }: { alert: import('../types').Alert }) {
  const topDriver = alert.drivers[0];
  const impactText =
    alert.severity === 'critical'
      ? 'Immediate attention required. This anomaly has high confidence and may indicate significant market manipulation or insider activity.'
      : alert.severity === 'high'
      ? 'Prompt review recommended. Elevated anomaly score suggests unusual but not yet critical trading behavior.'
      : 'Monitor situation. Moderate anomaly detected that may resolve naturally or warrant further observation.';

  return (
    <Paper sx={{ p: 2.5, border: '1px solid rgba(59,130,246,0.2)' }}>
      <Chip label="Business View" size="small" color="primary" variant="outlined" sx={{ mb: 2, fontSize: '0.7rem' }} />

      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.95rem', mb: 1 }}>
        Summary
      </Typography>
      <Typography variant="body2" sx={{ mb: 2, fontSize: '0.85rem', lineHeight: 1.7 }}>
        Unusual trading activity detected for <strong>{alert.symbol}</strong> at{' '}
        {format(new Date(alert.timestamp), 'HH:mm')}. The primary driver is a{' '}
        <strong>{topDriver.feature === 'volume' ? 'volume spike' : topDriver.feature === 'price_move' ? 'significant price move' : 'volatility burst'}</strong>{' '}
        contributing {Math.round(topDriver.contribution * 100)}% to the overall anomaly score of{' '}
        <strong>{alert.anomalyScore.toFixed(1)}</strong> ({alert.severity} severity).
      </Typography>

      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.95rem', mb: 1 }}>
        Impact Assessment
      </Typography>
      <Typography variant="body2" sx={{ mb: 2, fontSize: '0.85rem', lineHeight: 1.7 }}>
        {impactText}
      </Typography>

      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.95rem', mb: 1 }}>
        Recommended Actions
      </Typography>
      <Box component="ul" sx={{ pl: 2, m: 0 }}>
        {alert.recommendedActions.map((action, i) => (
          <Typography key={i} component="li" variant="body2" sx={{ fontSize: '0.85rem', mb: 0.5 }}>
            {action}
          </Typography>
        ))}
      </Box>
    </Paper>
  );
}

// ── Tech/Risk View ──
function TechView({ alert }: { alert: import('../types').Alert }) {
  return (
    <Paper sx={{ p: 2.5, border: '1px solid rgba(139,92,246,0.2)' }}>
      <Chip label="Tech / Risk View" size="small" color="secondary" variant="outlined" sx={{ mb: 2, fontSize: '0.7rem' }} />

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.7rem', color: 'text.secondary', mb: 1, display: 'block' }}>
            Z-SCORES
          </Typography>
          <Table size="small">
            <TableBody>
              {alert.drivers.map((d) => (
                <TableRow key={d.feature}>
                  <TableCell sx={{ fontSize: '0.8rem', border: 'none', pl: 0, py: 0.5 }}>
                    {d.feature}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.8rem', border: 'none', fontWeight: 600, py: 0.5 }}>
                    Z = {d.z.toFixed(1)}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.8rem', border: 'none', py: 0.5 }}>
                    {Math.round(d.contribution * 100)}% contribution
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.7rem', color: 'text.secondary', mb: 1, display: 'block' }}>
            MODEL CONFIGURATION
          </Typography>
          <Table size="small">
            <TableBody>
              {[
                ['Model Version', alert.model.version],
                ['Type', alert.model.type],
                ['Baseline Window', alert.model.window],
                ['Z-Score Cap', String(alert.model.zCap)],
                ['Threshold', String(alert.model.threshold)],
                ['Composite Score', alert.anomalyScore.toFixed(2)],
                ['Formula', '0.5*vol_z + 0.3*price_z + 0.2*volatility_z'],
              ].map(([label, value]) => (
                <TableRow key={label}>
                  <TableCell sx={{ fontSize: '0.75rem', color: 'text.secondary', border: 'none', pl: 0, py: 0.5, width: 140 }}>
                    {label}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.8rem', fontWeight: 500, border: 'none', py: 0.5 }}>
                    {value}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Grid>
      </Grid>
    </Paper>
  );
}
