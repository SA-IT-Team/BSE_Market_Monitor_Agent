import { Paper, Typography, Box, Grid } from '@mui/material';
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { Alert } from '../../types';

interface Props {
  alert: Alert;
}

interface TileProps {
  label: string;
  baselineValue: string;
  currentValue: string;
  changeDirection: 'up' | 'down' | 'flat';
  changeText: string;
}

function Tile({ label, baselineValue, currentValue, changeDirection, changeText }: TileProps) {
  const ChangeIcon = changeDirection === 'up' ? ArrowUp : changeDirection === 'down' ? ArrowDown : Minus;
  const changeColor = changeDirection === 'up' ? '#ef4444' : changeDirection === 'down' ? '#22c55e' : '#94a3b8';

  return (
    <Paper sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.02)' }}>
      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {label}
      </Typography>
      <Box className="flex items-end gap-4 mt-1">
        <Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.6rem', display: 'block' }}>Baseline</Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.9rem' }}>{baselineValue}</Typography>
        </Box>
        <Box className="flex items-center gap-0.5" sx={{ color: changeColor }}>
          <ChangeIcon size={14} />
          <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.7rem' }}>{changeText}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.6rem', display: 'block' }}>Current</Typography>
          <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.9rem', color: changeColor }}>{currentValue}</Typography>
        </Box>
      </Box>
    </Paper>
  );
}

export default function ComparisonTiles({ alert }: Props) {
  const volChange = alert.baseline.volume > 0
    ? ((alert.current.volume - alert.baseline.volume) / alert.baseline.volume * 100).toFixed(0)
    : '0';
  const retChange = alert.current.absReturn > alert.baseline.absReturn ? 'up' : alert.current.absReturn < alert.baseline.absReturn ? 'down' : 'flat';
  const volatilityRatio = alert.baseline.volatility > 0
    ? (alert.current.volatility / alert.baseline.volatility).toFixed(1)
    : '1.0';

  return (
    <Paper sx={{ p: 2.5 }}>
      <Typography variant="subtitle2" sx={{ color: 'text.secondary', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: 0.5, mb: 2 }}>
        What Changed? &mdash; Baseline vs Current
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Tile
            label="Volume"
            baselineValue={`${(alert.baseline.volume / 1000).toFixed(0)}K`}
            currentValue={`${(alert.current.volume / 1000).toFixed(0)}K`}
            changeDirection={Number(volChange) > 0 ? 'up' : 'flat'}
            changeText={`${volChange}%`}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <Tile
            label="Abs Return"
            baselineValue={`${(alert.baseline.absReturn * 100).toFixed(2)}%`}
            currentValue={`${(alert.current.absReturn * 100).toFixed(2)}%`}
            changeDirection={retChange as 'up' | 'down' | 'flat'}
            changeText={`${((alert.current.absReturn - alert.baseline.absReturn) * 100).toFixed(2)}%`}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <Tile
            label="Volatility"
            baselineValue={`${(alert.baseline.volatility * 100).toFixed(3)}%`}
            currentValue={`${(alert.current.volatility * 100).toFixed(3)}%`}
            changeDirection={Number(volatilityRatio) > 1.2 ? 'up' : 'flat'}
            changeText={`${volatilityRatio}x`}
          />
        </Grid>
      </Grid>
    </Paper>
  );
}
