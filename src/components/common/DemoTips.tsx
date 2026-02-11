import { useState } from 'react';
import { Paper, Typography, Box, Collapse, IconButton } from '@mui/material';
import { ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';

const TIPS = [
  'Press Play to start streaming market data',
  'Watch for red anomaly markers on the chart',
  'Open an alert to see the explainability panel',
  'Toggle between Business and Tech/Risk views',
  'Export alert as JSON or send to webhook',
];

export default function DemoTips() {
  const [open, setOpen] = useState(false);

  return (
    <Paper sx={{ p: 0, overflow: 'hidden', bgcolor: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.2)' }}>
      <Box
        className="flex items-center gap-2 px-3 py-2 cursor-pointer"
        onClick={() => setOpen((p) => !p)}
        sx={{ '&:hover': { bgcolor: 'rgba(59,130,246,0.08)' } }}
      >
        <Lightbulb size={16} className="text-blue-400" />
        <Typography variant="caption" sx={{ flex: 1, fontWeight: 600, color: '#60a5fa', fontSize: '0.75rem' }}>
          Demo Tips
        </Typography>
        <IconButton size="small" sx={{ p: 0 }}>
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </IconButton>
      </Box>
      <Collapse in={open}>
        <Box className="px-3 pb-2">
          {TIPS.map((tip, i) => (
            <Typography key={i} variant="caption" sx={{ display: 'block', color: 'text.secondary', fontSize: '0.7rem', py: 0.25 }}>
              {i + 1}. {tip}
            </Typography>
          ))}
        </Box>
      </Collapse>
    </Paper>
  );
}
