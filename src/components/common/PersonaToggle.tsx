import { ToggleButtonGroup, ToggleButton } from '@mui/material';
import { Briefcase, Code2 } from 'lucide-react';

interface Props {
  value: 'business' | 'tech';
  onChange: (v: 'business' | 'tech') => void;
}

export default function PersonaToggle({ value, onChange }: Props) {
  return (
    <ToggleButtonGroup
      value={value}
      exclusive
      onChange={(_, v) => v && onChange(v)}
      size="small"
    >
      <ToggleButton value="business" sx={{ fontSize: '0.75rem', gap: 0.5, px: 1.5 }}>
        <Briefcase size={14} /> Business
      </ToggleButton>
      <ToggleButton value="tech" sx={{ fontSize: '0.75rem', gap: 0.5, px: 1.5 }}>
        <Code2 size={14} /> Tech / Risk
      </ToggleButton>
    </ToggleButtonGroup>
  );
}
