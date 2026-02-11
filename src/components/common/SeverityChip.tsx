import { Chip } from '@mui/material';
import { Severity } from '../../types';

const SEVERITY_CONFIG: Record<Severity, { color: string; bg: string }> = {
  critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
  high: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  medium: { color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
};

export default function SeverityChip({ severity }: { severity: Severity }) {
  const config = SEVERITY_CONFIG[severity];
  return (
    <Chip
      label={severity.toUpperCase()}
      size="small"
      sx={{
        color: config.color,
        bgcolor: config.bg,
        fontWeight: 700,
        fontSize: '0.65rem',
        height: 22,
        letterSpacing: 0.5,
      }}
    />
  );
}
