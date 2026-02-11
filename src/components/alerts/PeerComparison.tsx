import { Paper, Typography, Box, Chip } from '@mui/material';
import { Users, AlertTriangle } from 'lucide-react';
import { Alert } from '../../types';

interface Props {
  alert: Alert;
}

export default function PeerComparison({ alert }: Props) {
  return (
    <Paper sx={{ p: 2.5 }}>
      <Box className="flex items-center gap-2 mb-2">
        <Users size={16} className="text-slate-400" />
        <Typography variant="subtitle2" sx={{ color: 'text.secondary', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
          Peer Comparison
        </Typography>
      </Box>

      <Box className="flex flex-wrap gap-6 mb-2">
        <Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.65rem' }}>Peers Median Return</Typography>
          <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '1rem' }}>
            {(alert.peerMedianReturn * 100).toFixed(2)}%
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.65rem' }}>{alert.symbol} Return</Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: 600,
              fontSize: '1rem',
              color: Math.abs(alert.symbolReturn) > Math.abs(alert.peerMedianReturn) * 2 ? '#ef4444' : 'text.primary',
            }}
          >
            {(alert.symbolReturn * 100).toFixed(2)}%
          </Typography>
        </Box>
      </Box>

      {alert.marketWideNote ? (
        <Box className="flex items-center gap-2" sx={{ p: 1, borderRadius: 1, bgcolor: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
          <AlertTriangle size={14} className="text-amber-500" />
          <Typography variant="caption" sx={{ color: '#f59e0b', fontSize: '0.75rem' }}>
            {alert.marketWideNote}
          </Typography>
        </Box>
      ) : (
        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
          Symbol return diverges from peers, supporting the anomaly signal.
        </Typography>
      )}
    </Paper>
  );
}
