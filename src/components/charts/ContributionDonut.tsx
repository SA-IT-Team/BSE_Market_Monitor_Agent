import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Box, Typography } from '@mui/material';
import { Driver } from '../../types';

const COLORS = ['#3b82f6', '#f59e0b', '#8b5cf6', '#22c55e'];

const FEATURE_LABELS: Record<string, string> = {
  volume: 'Volume',
  price_move: 'Price Move',
  volatility: 'Volatility',
};

interface Props {
  drivers: Driver[];
}

export default function ContributionDonut({ drivers }: Props) {
  const data = drivers.map((d) => ({
    name: FEATURE_LABELS[d.feature] || d.feature,
    value: Math.round(d.contribution * 100),
  }));

  return (
    <Box className="flex items-center gap-4">
      <Box sx={{ width: 140, height: 140 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={35}
              outerRadius={60}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: 8,
                fontSize: 12,
              }}
              formatter={(value: number) => [`${value}%`, 'Contribution']}
            />
          </PieChart>
        </ResponsiveContainer>
      </Box>
      <Box className="space-y-1.5">
        {data.map((d, i) => (
          <Box key={d.name} className="flex items-center gap-2">
            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: COLORS[i % COLORS.length] }} />
            <Typography variant="caption" sx={{ fontSize: '0.75rem' }}>
              {d.name}: <strong>{d.value}%</strong>
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
