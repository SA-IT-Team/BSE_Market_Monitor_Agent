import { Chip } from '@mui/material';
import { AlertStatus } from '../../types';

const STATUS_CONFIG: Record<AlertStatus, { color: string; bg: string; label: string }> = {
  new: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)', label: 'New' },
  acknowledged: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', label: 'Acknowledged' },
  closed: { color: '#64748b', bg: 'rgba(100,116,139,0.12)', label: 'Closed' },
};

export default function StatusChip({ status }: { status: AlertStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <Chip
      label={config.label}
      size="small"
      sx={{
        color: config.color,
        bgcolor: config.bg,
        fontWeight: 600,
        fontSize: '0.7rem',
        height: 22,
      }}
    />
  );
}
