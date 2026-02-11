import { Tick, Alert, Driver, Severity, AlertType, AppSettings, SENSITIVITY_THRESHOLDS } from '../types';

function mean(arr: number[]): number {
  if (arr.length === 0) return 0;
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

function std(arr: number[]): number {
  if (arr.length < 2) return 1;
  const m = mean(arr);
  const variance = arr.reduce((s, v) => s + (v - m) ** 2, 0) / (arr.length - 1);
  return Math.sqrt(variance) || 1;
}

interface RollingStats {
  meanVolume: number;
  stdVolume: number;
  meanAbsReturn: number;
  stdAbsReturn: number;
  meanVolatility: number;
  stdVolatility: number;
}

export function computeRollingStats(ticks: Tick[], windowMinutes: number): RollingStats {
  if (ticks.length < 10) {
    return { meanVolume: 1, stdVolume: 1, meanAbsReturn: 0.001, stdAbsReturn: 0.001, meanVolatility: 0.001, stdVolatility: 0.001 };
  }

  const cutoff = ticks.length > windowMinutes ? ticks.length - windowMinutes : 0;
  const window = ticks.slice(cutoff);

  const volumes = window.map((t) => t.volume);
  const returns: number[] = [];
  for (let i = 1; i < window.length; i++) {
    returns.push(Math.abs((window[i].price - window[i - 1].price) / window[i - 1].price));
  }

  // Volatility: rolling std of returns over last 10 ticks
  const volValues: number[] = [];
  for (let i = 10; i < window.length; i++) {
    const chunk = returns.slice(i - 10, i);
    volValues.push(std(chunk));
  }

  return {
    meanVolume: mean(volumes),
    stdVolume: std(volumes),
    meanAbsReturn: mean(returns) || 0.001,
    stdAbsReturn: std(returns) || 0.001,
    meanVolatility: mean(volValues) || 0.001,
    stdVolatility: std(volValues) || 0.001,
  };
}

export interface DetectionResult {
  anomalyScore: number;
  volumeZ: number;
  priceZ: number;
  volZ: number;
  isAnomaly: boolean;
  severity: Severity;
  type: AlertType;
  drivers: Driver[];
  baseline: { volume: number; absReturn: number; volatility: number };
  current: { volume: number; absReturn: number; volatility: number };
}

export function detectAnomaly(
  symbolTicks: Tick[],
  settings: AppSettings,
): DetectionResult | null {
  if (symbolTicks.length < settings.baselineWindow + settings.detectionWindow) return null;

  const baselineEnd = symbolTicks.length - settings.detectionWindow;
  const baselineTicks = symbolTicks.slice(0, baselineEnd);
  const recentTicks = symbolTicks.slice(baselineEnd);

  const stats = computeRollingStats(baselineTicks, settings.baselineWindow);
  const threshold = SENSITIVITY_THRESHOLDS[settings.sensitivity];
  const zCap = settings.zScoreCap;

  // Current metrics
  const currentVolume = mean(recentTicks.map((t) => t.volume));
  const currentReturns: number[] = [];
  for (let i = 1; i < recentTicks.length; i++) {
    currentReturns.push(Math.abs((recentTicks[i].price - recentTicks[i - 1].price) / recentTicks[i - 1].price));
  }
  const currentAbsReturn = mean(currentReturns) || 0;
  const currentVolatility = std(currentReturns) || 0;

  // Z-scores capped
  let volumeZ = Math.min((currentVolume - stats.meanVolume) / stats.stdVolume, zCap);
  let priceZ = Math.min((currentAbsReturn - stats.meanAbsReturn) / stats.stdAbsReturn, zCap);
  let volZ = Math.min((currentVolatility - stats.meanVolatility) / stats.stdVolatility, zCap);

  volumeZ = Math.max(volumeZ, 0);
  priceZ = Math.max(priceZ, 0);
  volZ = Math.max(volZ, 0);

  const anomalyScore = 0.5 * volumeZ + 0.3 * priceZ + 0.2 * volZ;
  const isAnomaly = anomalyScore > threshold || volumeZ > threshold || priceZ > threshold || volZ > threshold;

  if (!isAnomaly) return null;

  // Determine type from top driver
  const driverScores = [
    { feature: 'volume' as const, z: volumeZ, weight: 0.5 },
    { feature: 'price_move' as const, z: priceZ, weight: 0.3 },
    { feature: 'volatility' as const, z: volZ, weight: 0.2 },
  ];

  const totalWeighted = driverScores.reduce((s, d) => s + d.z * d.weight, 0) || 1;

  const drivers: Driver[] = driverScores
    .map((d) => ({
      feature: d.feature,
      z: Math.round(d.z * 10) / 10,
      contribution: Math.round((d.z * d.weight / totalWeighted) * 100) / 100,
      label: getDriverLabel(d.feature, d.z, stats, currentVolume, currentAbsReturn, currentVolatility),
    }))
    .sort((a, b) => b.contribution - a.contribution);

  const topDriver = drivers[0].feature;
  const type: AlertType =
    topDriver === 'volume' ? 'Volume Spike' :
    topDriver === 'price_move' ? 'Price Move' : 'Volatility Burst';

  const severity: Severity =
    anomalyScore >= 5.0 ? 'critical' :
    anomalyScore >= 4.0 ? 'high' : 'medium';

  return {
    anomalyScore: Math.round(anomalyScore * 10) / 10,
    volumeZ, priceZ, volZ,
    isAnomaly, severity, type, drivers,
    baseline: {
      volume: Math.round(stats.meanVolume),
      absReturn: Math.round(stats.meanAbsReturn * 10000) / 10000,
      volatility: Math.round(stats.meanVolatility * 10000) / 10000,
    },
    current: {
      volume: Math.round(currentVolume),
      absReturn: Math.round(currentAbsReturn * 10000) / 10000,
      volatility: Math.round(currentVolatility * 10000) / 10000,
    },
  };
}

function getDriverLabel(
  feature: string,
  z: number,
  stats: RollingStats,
  curVol: number,
  curRet: number,
  curVolatility: number,
): string {
  const zRounded = (Math.round(z * 10) / 10).toFixed(1);
  switch (feature) {
    case 'volume': {
      const ratio = (curVol / stats.meanVolume).toFixed(1);
      return `Volume is ${ratio}x above ${Math.round(stats.meanVolume / 1000)}K baseline (Z=${zRounded})`;
    }
    case 'price_move': {
      const pct = (curRet * 100).toFixed(2);
      return `Price moved ${pct}% in detection window (Z=${zRounded})`;
    }
    case 'volatility': {
      const ratio = (curVolatility / stats.meanVolatility).toFixed(1);
      return `Volatility increased ${ratio}x baseline (Z=${zRounded})`;
    }
    default:
      return '';
  }
}
