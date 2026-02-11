import { Paper, Box, Typography, Chip } from '@mui/material';
import { Clock, Hash, BarChart3 } from 'lucide-react';
import { format } from 'date-fns';
import { Alert } from '../../types';
import SeverityChip from '../common/SeverityChip';
import StatusChip from '../common/StatusChip';

interface Props {
  alert: Alert;
}

export default function AlertSummaryCard({ alert }: Props) {
  return (
    <Paper sx={{ p: 2.5 }}>
      <Box className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <Box>
          <Box className="flex items-center gap-2 mb-1">
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
              {alert.symbol}
            </Typography>
            <SeverityChip severity={alert.severity} />
            <StatusChip status={alert.status} />
          </Box>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {alert.type}
          </Typography>
        </Box>
        <Box
          sx={{
            px: 2,
            py: 1,
            borderRadius: 2,
            bgcolor: alert.severity === 'critical' ? 'rgba(239,68,68,0.1)' : alert.severity === 'high' ? 'rgba(245,158,11,0.1)' : 'rgba(59,130,246,0.1)',
            textAlign: 'center',
          }}
        >
          <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'text.secondary' }}>SCORE</Typography>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: alert.severity === 'critical' ? '#ef4444' : alert.severity === 'high' ? '#f59e0b' : '#3b82f6',
            }}
          >
            {alert.anomalyScore.toFixed(1)}
          </Typography>
        </Box>
      </Box>

      <Box className="flex flex-wrap gap-4">
        <Box className="flex items-center gap-1.5">
          <Hash size={14} className="text-slate-400" />
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
            {alert.id}
          </Typography>
        </Box>
        <Box className="flex items-center gap-1.5">
          <Clock size={14} className="text-slate-400" />
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
            {format(new Date(alert.timestamp), 'yyyy-MM-dd HH:mm:ss')}
          </Typography>
        </Box>
        <Box className="flex items-center gap-1.5">
          <BarChart3 size={14} className="text-slate-400" />
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
            SLA: 15m response (mock)
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}
