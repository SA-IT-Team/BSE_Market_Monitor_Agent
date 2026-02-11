import { Box, Typography, LinearProgress } from '@mui/material';
import { Driver } from '../../types';

const FEATURE_COLORS: Record<string, string> = {
  volume: '#3b82f6',
  price_move: '#f59e0b',
  volatility: '#8b5cf6',
};

interface Props {
  drivers: Driver[];
}

export default function ContributionBars({ drivers }: Props) {
  return (
    <Box className="space-y-3">
      {drivers.map((d) => (
        <Box key={d.feature}>
          <Box className="flex items-center justify-between mb-0.5">
            <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
              {d.label}
            </Typography>
          </Box>
          <Box className="flex items-center gap-2">
            <LinearProgress
              variant="determinate"
              value={Math.min(d.contribution * 100, 100)}
              sx={{
                flex: 1,
                height: 8,
                borderRadius: 4,
                bgcolor: 'rgba(255,255,255,0.05)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 4,
                  bgcolor: FEATURE_COLORS[d.feature] || '#3b82f6',
                },
              }}
            />
            <Typography variant="caption" sx={{ minWidth: 40, textAlign: 'right', fontWeight: 600, fontSize: '0.75rem' }}>
              {Math.round(d.contribution * 100)}%
            </Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
