import { useMemo } from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
} from 'recharts';
import { Paper, Typography, Box } from '@mui/material';
import { Tick } from '../../types';
import { useAlertStore } from '../../store/alertStore';
import { format } from 'date-fns';

interface Props {
  ticks: Tick[];
  symbol: string; // 'ALL' means show first selected or RELIANCE
}

export default function PriceVolumeChart({ ticks, symbol }: Props) {
  const { alerts } = useAlertStore();

  const displaySymbol = symbol === 'ALL' ? 'RELIANCE' : symbol;

  const chartData = useMemo(() => {
    const filtered = ticks.filter((t) => t.symbol === displaySymbol);
    return filtered.map((t) => ({
      time: format(new Date(t.timestamp), 'HH:mm'),
      timestamp: t.timestamp,
      price: t.price,
      volume: t.volume,
    }));
  }, [ticks, displaySymbol]);

  const anomalyPoints = useMemo(() => {
    return alerts
      .filter((a) => a.symbol === displaySymbol)
      .map((a) => ({
        time: format(new Date(a.timestamp), 'HH:mm'),
        price: chartData.find((d) => d.time === format(new Date(a.timestamp), 'HH:mm'))?.price,
        alertId: a.id,
        severity: a.severity,
      }))
      .filter((p) => p.price !== undefined);
  }, [alerts, displaySymbol, chartData]);

  if (chartData.length === 0) {
    return (
      <Paper sx={{ p: 3, height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="body2">No data available. Start streaming to see chart.</Typography>
      </Paper>
    );
  }

  const priceMin = Math.min(...chartData.map((d) => d.price)) * 0.999;
  const priceMax = Math.max(...chartData.map((d) => d.price)) * 1.001;

  return (
    <Paper sx={{ p: 2, height: '100%' }}>
      <Box className="flex items-center justify-between mb-2">
        <Typography variant="subtitle2" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
          {displaySymbol} &mdash; Price & Volume
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {chartData.length} ticks
        </Typography>
      </Box>
      <ResponsiveContainer width="100%" height={340}>
        <ComposedChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 10, fill: '#94a3b8' }}
            stroke="#334155"
            interval="preserveStartEnd"
            minTickGap={40}
          />
          <YAxis
            yAxisId="price"
            orientation="left"
            domain={[priceMin, priceMax]}
            tick={{ fontSize: 10, fill: '#94a3b8' }}
            stroke="#334155"
            tickFormatter={(v: number) => v.toFixed(0)}
          />
          <YAxis
            yAxisId="volume"
            orientation="right"
            tick={{ fontSize: 10, fill: '#94a3b8' }}
            stroke="#334155"
            tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}K`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: 8,
              fontSize: 12,
              color: '#e2e8f0',
            }}
            formatter={(value: number, name: string) => {
              if (name === 'price') return [`₹${value.toFixed(2)}`, 'Price'];
              return [value.toLocaleString(), 'Volume'];
            }}
          />
          <Bar yAxisId="volume" dataKey="volume" fill="rgba(59,130,246,0.2)" radius={[2, 2, 0, 0]} />
          <Line
            yAxisId="price"
            type="monotone"
            dataKey="price"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          {anomalyPoints.map((p, i) => (
            <ReferenceDot
              key={i}
              yAxisId="price"
              x={p.time}
              y={p.price!}
              r={6}
              fill="#ef4444"
              stroke="#ef4444"
              strokeWidth={2}
              isFront
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </Paper>
  );
}
