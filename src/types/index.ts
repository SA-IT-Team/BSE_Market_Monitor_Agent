// ── Market Data ──

export interface Tick {
  timestamp: string; // ISO
  symbol: string;
  price: number;
  volume: number;
  bidAskSpread?: number;
}

export interface DerivedTick extends Tick {
  return1m: number;
  rollingMeanVolume: number;
  rollingStdVolume: number;
  rollingMeanAbsReturn: number;
  rollingStdAbsReturn: number;
  rollingVolatility: number;
  rollingMeanVolatility: number;
  rollingStdVolatility: number;
}

// ── Detection ──

export interface Driver {
  feature: 'volume' | 'price_move' | 'volatility';
  z: number;
  contribution: number;
  label: string; // human-readable
}

export type Severity = 'medium' | 'high' | 'critical';
export type AlertType = 'Volume Spike' | 'Price Move' | 'Volatility Burst';
export type AlertStatus = 'new' | 'acknowledged' | 'closed';

export interface Alert {
  id: string;
  timestamp: string;
  symbol: string;
  anomalyScore: number;
  severity: Severity;
  type: AlertType;
  status: AlertStatus;
  drivers: Driver[];
  baseline: {
    volume: number;
    absReturn: number;
    volatility: number;
  };
  current: {
    volume: number;
    absReturn: number;
    volatility: number;
  };
  peerMedianReturn: number;
  symbolReturn: number;
  marketWideNote?: string;
  analystNotes: string;
  model: {
    version: string;
    type: string;
    window: string;
    zCap: number;
    threshold: number;
  };
  recommendedActions: string[];
}

// ── Webhook ──

export interface WebhookLog {
  id: string;
  timestamp: string;
  alertId: string;
  payload: string;
  status: 'sent';
}

// ── Settings ──

export type SensitivityLevel = 'low' | 'medium' | 'high';

export interface AppSettings {
  sensitivity: SensitivityLevel;
  baselineWindow: number; // minutes
  detectionWindow: number; // minutes
  zScoreCap: number;
  peerFilterEnabled: boolean;
  streamingInterval: number; // ms
}

export const DEFAULT_SETTINGS: AppSettings = {
  sensitivity: 'medium',
  baselineWindow: 60,
  detectionWindow: 10,
  zScoreCap: 6,
  peerFilterEnabled: true,
  streamingInterval: 800,
};

export const SENSITIVITY_THRESHOLDS: Record<SensitivityLevel, number> = {
  low: 4.0,
  medium: 3.0,
  high: 2.0,
};

// ── Symbol Metadata ──

export interface SymbolMeta {
  symbol: string;
  name: string;
  basePrice: number;
  avgVolume: number;
}

export const SYMBOLS: SymbolMeta[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', basePrice: 2900, avgVolume: 120000 },
  { symbol: 'TCS', name: 'Tata Consultancy', basePrice: 4100, avgVolume: 45000 },
  { symbol: 'INFY', name: 'Infosys Ltd', basePrice: 1850, avgVolume: 80000 },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', basePrice: 1720, avgVolume: 65000 },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', basePrice: 1280, avgVolume: 70000 },
  { symbol: 'SBIN', name: 'State Bank of India', basePrice: 820, avgVolume: 95000 },
  { symbol: 'WIPRO', name: 'Wipro Ltd', basePrice: 580, avgVolume: 55000 },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel', basePrice: 1650, avgVolume: 50000 },
];
