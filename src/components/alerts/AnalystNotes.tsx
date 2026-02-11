import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
} from '@mui/material';

interface Props {
  open: boolean;
  onClose: () => void;
  alertId: string;
  currentNotes: string;
  onSave: (notes: string) => void;
}

export default function AnalystNotes({ open, onClose, alertId, currentNotes, onSave }: Props) {
  const [notes, setNotes] = useState(currentNotes);

  const handleSave = () => {
    onSave(notes);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { bgcolor: 'background.paper' } }}>
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h6" sx={{ fontSize: '1rem' }}>Analyst Notes</Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>{alertId}</Typography>
      </DialogTitle>
      <DialogContent>
        <TextField
          multiline
          rows={6}
          fullWidth
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add investigation notes, observations, or follow-up actions..."
          sx={{ mt: 1 }}
          InputProps={{ sx: { fontSize: '0.85rem' } }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} size="small" color="inherit">Cancel</Button>
        <Button onClick={handleSave} size="small" variant="contained">Save Notes</Button>
      </DialogActions>
    </Dialog>
  );
}
