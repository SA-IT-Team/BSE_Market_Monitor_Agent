import { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Button,
  IconButton,
  Tooltip,
  Chip,
  Snackbar,
  Alert as MuiAlert,
  InputAdornment,
} from '@mui/material';
import { Search, FileDown, StickyNote, Eye, CheckCircle, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

import { useAlertStore } from '../store/alertStore';
import { Alert } from '../types';
import SeverityChip from '../components/common/SeverityChip';
import StatusChip from '../components/common/StatusChip';
import AnalystNotes from '../components/alerts/AnalystNotes';

type SortKey = 'timestamp' | 'symbol' | 'anomalyScore' | 'severity' | 'type' | 'status';
type SortDir = 'asc' | 'desc';

const severityOrder = { critical: 3, high: 2, medium: 1 };

export default function AlertsList() {
  const navigate = useNavigate();
  const { alerts, updateStatus, updateNotes } = useAlertStore();
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('timestamp');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [notesDialog, setNotesDialog] = useState<{ open: boolean; alert: Alert | null }>({ open: false, alert: null });
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string }>({ open: false, message: '' });

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const filtered = useMemo(() => {
    let data = [...alerts];
    if (search) {
      const q = search.toLowerCase();
      data = data.filter((a) => a.symbol.toLowerCase().includes(q) || a.id.toLowerCase().includes(q) || a.type.toLowerCase().includes(q));
    }
    data.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'timestamp': cmp = a.timestamp.localeCompare(b.timestamp); break;
        case 'symbol': cmp = a.symbol.localeCompare(b.symbol); break;
        case 'anomalyScore': cmp = a.anomalyScore - b.anomalyScore; break;
        case 'severity': cmp = severityOrder[a.severity] - severityOrder[b.severity]; break;
        case 'type': cmp = a.type.localeCompare(b.type); break;
        case 'status': cmp = a.status.localeCompare(b.status); break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return data;
  }, [alerts, search, sortKey, sortDir]);

  const exportAlerts = () => {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alerts_export_${format(new Date(), 'yyyyMMdd_HHmmss')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSnackbar({ open: true, message: 'Alerts exported successfully' });
  };

  return (
    <Box className="space-y-4">
      <Box className="flex flex-wrap items-center justify-between gap-3">
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>Alerts</Typography>
          <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
            {alerts.length} total alerts &middot; {alerts.filter((a) => a.status === 'new').length} unresolved
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={<FileDown size={16} />}
          onClick={exportAlerts}
          disabled={filtered.length === 0}
        >
          Export JSON
        </Button>
      </Box>

      {/* Search */}
      <TextField
        size="small"
        placeholder="Search by symbol, alert ID, or type..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search size={16} />
            </InputAdornment>
          ),
          sx: { fontSize: '0.85rem' },
        }}
        sx={{ maxWidth: 380 }}
        fullWidth
      />

      {/* Table */}
      {filtered.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {alerts.length === 0 ? 'No alerts yet. Start streaming on the Dashboard to detect anomalies.' : 'No alerts match your search.'}
          </Typography>
        </Paper>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <TableContainer component={Paper} sx={{ maxHeight: 'calc(100vh - 280px)' }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  {(['timestamp', 'symbol', 'anomalyScore', 'severity', 'type', 'status'] as SortKey[]).map((key) => (
                    <TableCell key={key}>
                      <TableSortLabel
                        active={sortKey === key}
                        direction={sortKey === key ? sortDir : 'asc'}
                        onClick={() => handleSort(key)}
                        sx={{ fontSize: '0.75rem' }}
                      >
                        {key === 'anomalyScore' ? 'Score' : key.charAt(0).toUpperCase() + key.slice(1)}
                      </TableSortLabel>
                    </TableCell>
                  ))}
                  <TableCell sx={{ fontSize: '0.75rem' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((alert) => (
                  <TableRow key={alert.id} hover sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' } }}>
                    <TableCell sx={{ fontSize: '0.8rem' }}>
                      {format(new Date(alert.timestamp), 'HH:mm:ss')}
                    </TableCell>
                    <TableCell>
                      <Chip label={alert.symbol} size="small" sx={{ fontWeight: 600, fontSize: '0.7rem', height: 22 }} />
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.85rem', fontWeight: 600 }}>
                      {alert.anomalyScore.toFixed(1)}
                    </TableCell>
                    <TableCell><SeverityChip severity={alert.severity} /></TableCell>
                    <TableCell sx={{ fontSize: '0.8rem' }}>{alert.type}</TableCell>
                    <TableCell><StatusChip status={alert.status} /></TableCell>
                    <TableCell>
                      <Box className="flex items-center gap-0.5">
                        <Tooltip title="View details">
                          <IconButton size="small" onClick={() => navigate(`/alerts/${alert.id}`)}>
                            <Eye size={16} />
                          </IconButton>
                        </Tooltip>
                        {alert.status === 'new' && (
                          <Tooltip title="Acknowledge">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatus(alert.id, 'acknowledged');
                                setSnackbar({ open: true, message: `Alert ${alert.id} acknowledged` });
                              }}
                              sx={{ color: '#f59e0b' }}
                            >
                              <CheckCircle size={16} />
                            </IconButton>
                          </Tooltip>
                        )}
                        {alert.status !== 'closed' && (
                          <Tooltip title="Close">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatus(alert.id, 'closed');
                                setSnackbar({ open: true, message: `Alert ${alert.id} closed` });
                              }}
                              sx={{ color: '#64748b' }}
                            >
                              <XCircle size={16} />
                            </IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title="Analyst notes">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              setNotesDialog({ open: true, alert });
                            }}
                          >
                            <StickyNote size={16} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </motion.div>
      )}

      {/* Notes dialog */}
      {notesDialog.alert && (
        <AnalystNotes
          open={notesDialog.open}
          onClose={() => setNotesDialog({ open: false, alert: null })}
          alertId={notesDialog.alert.id}
          currentNotes={notesDialog.alert.analystNotes}
          onSave={(notes) => updateNotes(notesDialog.alert!.id, notes)}
        />
      )}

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
  );
}
