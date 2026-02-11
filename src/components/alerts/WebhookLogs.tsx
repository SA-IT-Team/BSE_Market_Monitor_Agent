import { Paper, Typography, Box } from '@mui/material';
import { format } from 'date-fns';
import { useAlertStore } from '../../store/alertStore';
import { Send } from 'lucide-react';

export default function WebhookLogs() {
  const { webhookLogs } = useAlertStore();

  if (webhookLogs.length === 0) return null;

  return (
    <Paper sx={{ p: 2.5 }}>
      <Box className="flex items-center gap-2 mb-2">
        <Send size={14} className="text-slate-400" />
        <Typography variant="subtitle2" sx={{ color: 'text.secondary', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
          Webhook Logs
        </Typography>
      </Box>
      <Box className="space-y-1.5" sx={{ maxHeight: 200, overflow: 'auto' }}>
        {webhookLogs.slice(0, 10).map((log) => (
          <Box
            key={log.id}
            sx={{ p: 1, borderRadius: 1, bgcolor: 'rgba(255,255,255,0.02)', fontSize: '0.75rem' }}
          >
            <Box className="flex items-center justify-between">
              <Typography variant="caption" sx={{ fontWeight: 600, color: '#22c55e', fontSize: '0.7rem' }}>
                {log.status.toUpperCase()}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.65rem' }}>
                {format(new Date(log.timestamp), 'HH:mm:ss')}
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.65rem' }}>
              Alert: {log.alertId}
            </Typography>
          </Box>
        ))}
      </Box>
    </Paper>
  );
}
