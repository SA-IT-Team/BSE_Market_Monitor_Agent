import { Paper, Typography, Box, Divider } from '@mui/material';
import { Alert } from '../../types';
import ContributionDonut from '../charts/ContributionDonut';
import ContributionBars from '../charts/ContributionBars';

interface Props {
  alert: Alert;
}

export default function ReasonPanel({ alert }: Props) {
  const topDriver = alert.drivers[0];

  return (
    <Paper sx={{ p: 2.5 }}>
      <Typography variant="subtitle2" sx={{ color: 'text.secondary', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: 0.5, mb: 2 }}>
        Explainability &mdash; Why this alert was raised
      </Typography>

      <Box sx={{ mb: 2, p: 1.5, borderRadius: 2, bgcolor: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)' }}>
        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem', color: '#60a5fa' }}>
          Primary driver: {topDriver.feature === 'volume' ? 'Volume spike' : topDriver.feature === 'price_move' ? 'Price move' : 'Volatility burst'} ({Math.round(topDriver.contribution * 100)}%)
        </Typography>
      </Box>

      <Box className="flex flex-col md:flex-row gap-4">
        <Box className="flex-1">
          <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.7rem', color: 'text.secondary', mb: 1.5, display: 'block' }}>
            DRIVER CONTRIBUTIONS
          </Typography>
          <ContributionBars drivers={alert.drivers} />
        </Box>
        <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', md: 'block' } }} />
        <Box>
          <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.7rem', color: 'text.secondary', mb: 1.5, display: 'block' }}>
            CONTRIBUTION SPLIT
          </Typography>
          <ContributionDonut drivers={alert.drivers} />
        </Box>
      </Box>
    </Paper>
  );
}
