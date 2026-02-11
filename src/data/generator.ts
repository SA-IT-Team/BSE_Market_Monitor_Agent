import { Tick, SYMBOLS, SymbolMeta } from '../types';

// Seeded pseudo-random for deterministic data
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function gaussianRandom(rand: () => number): number {
  const u1 = rand();
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1 || 0.001)) * Math.cos(2 * Math.PI * u2);
}

interface AnomalyInjection {
  symbol: string;
  minuteIndex: number; // minutes from market open (9:15)
  type: 'volume_spike' | 'price_jump' | 'volatility_burst';
  multiplier: number;
  durationMinutes: number;
}

const ANOMALY_INJECTIONS: AnomalyInjection[] = [
  { symbol: 'RELIANCE', minuteIndex: 117, type: 'volume_spike', multiplier: 4.2, durationMinutes: 8 },
  { symbol: 'TCS', minuteIndex: 270, type: 'price_jump', multiplier: 2.8, durationMinutes: 10 },
  { symbol: 'INFY', minuteIndex: 305, type: 'volatility_burst', multiplier: 2.1, durationMinutes: 12 },
];

function generateSymbolTicks(meta: SymbolMeta, rand: () => number): Tick[] {
  const ticks: Tick[] = [];
  const baseDate = '2026-02-10';
  const startHour = 9;
  const startMinute = 15;
  const totalMinutes = 375; // 9:15 to 15:30

  let price = meta.basePrice;
  const drift = 0.00001; // slight upward drift
  const baseVol = 0.0008; // ~0.08% per minute volatility

  for (let m = 0; m < totalMinutes; m++) {
    const hour = Math.floor((startMinute + m) / 60) + startHour;
    const minute = (startMinute + m) % 60;
    const ts = `${baseDate}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`;

    // Volume: base with intraday U-shape pattern
    const normalizedTime = m / totalMinutes;
    const uShape = 1.4 - 0.8 * Math.sin(Math.PI * normalizedTime); // higher at open/close
    let volume = Math.round(meta.avgVolume * uShape * (0.7 + 0.6 * rand()));

    // Price: geometric Brownian motion
    let returnVal = drift + baseVol * gaussianRandom(rand);

    // Check for anomaly injection
    const injection = ANOMALY_INJECTIONS.find(
      (a) => a.symbol === meta.symbol && m >= a.minuteIndex && m < a.minuteIndex + a.durationMinutes
    );

    if (injection) {
      switch (injection.type) {
        case 'volume_spike':
          volume = Math.round(volume * injection.multiplier);
          returnVal += 0.003 * gaussianRandom(rand); // mild price effect
          break;
        case 'price_jump':
          returnVal = (injection.multiplier / 100) / injection.durationMinutes + baseVol * 0.5 * gaussianRandom(rand);
          volume = Math.round(volume * 1.8); // some volume increase
          break;
        case 'volatility_burst':
          returnVal = baseVol * injection.multiplier * gaussianRandom(rand);
          volume = Math.round(volume * 1.3);
          break;
      }
    }

    price = price * (1 + returnVal);
    price = Math.round(price * 100) / 100;

    ticks.push({
      timestamp: ts,
      symbol: meta.symbol,
      price,
      volume: Math.max(volume, 100),
    });
  }

  return ticks;
}

const STORAGE_KEY = 'bse_demo_ticks';

export function generateAllTicks(): Tick[] {
  const cached = localStorage.getItem(STORAGE_KEY);
  if (cached) {
    try {
      return JSON.parse(cached) as Tick[];
    } catch {
      // regenerate
    }
  }

  const rand = seededRandom(42);
  const allTicks: Tick[] = [];

  for (const meta of SYMBOLS) {
    allTicks.push(...generateSymbolTicks(meta, rand));
  }

  // Sort by timestamp then symbol for streaming order
  allTicks.sort((a, b) => a.timestamp.localeCompare(b.timestamp) || a.symbol.localeCompare(b.symbol));

  localStorage.setItem(STORAGE_KEY, JSON.stringify(allTicks));
  return allTicks;
}

export function clearTickData() {
  localStorage.removeItem(STORAGE_KEY);
}
