import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Tick, Alert, SYMBOLS } from '../types';
import { generateAllTicks, clearTickData } from '../data/generator';
import { detectAnomaly } from '../engine/detection';
import { computePeerComparison } from '../engine/peerFilter';
import { useSettingsStore } from './settingsStore';
import { useAlertStore } from './alertStore';

interface StreamingState {
  allTicks: Tick[];
  currentIndex: number;
  isPlaying: boolean;
  currentTimestamp: string | null;
  selectedSymbol: string; // 'ALL' or specific symbol
  timeWindow: '30m' | '2h' | '1d';
  intervalId: number | null;

  initialize: () => void;
  play: () => void;
  pause: () => void;
  step: () => void;
  setSelectedSymbol: (s: string) => void;
  setTimeWindow: (w: '30m' | '2h' | '1d') => void;
  reset: () => void;

  // Derived getters
  getVisibleTicks: () => Tick[];
  getSymbolTicks: (symbol: string) => Tick[];
  getLatestPrices: () => Map<string, { price: number; change: number }>;
}

let _intervalHandle: ReturnType<typeof setInterval> | null = null;

export const useStreamingStore = create<StreamingState>()(
  persist(
    (set, get) => ({
      allTicks: [],
      currentIndex: 0,
      isPlaying: false,
      currentTimestamp: null,
      selectedSymbol: 'ALL',
      timeWindow: '30m',
      intervalId: null,

      initialize: () => {
        const ticks = generateAllTicks();
        set({ allTicks: ticks });
        const currentIdx = get().currentIndex;
        // Reset if at start, beyond end, or stale (past available data)
        if (currentIdx === 0 || currentIdx >= ticks.length - SYMBOLS.length || ticks.length === 0) {
          const startIdx = Math.min(60 * SYMBOLS.length, ticks.length - 1);
          set({ currentIndex: startIdx, currentTimestamp: ticks[startIdx]?.timestamp || null });
        }
      },

      play: () => {
        if (_intervalHandle) clearInterval(_intervalHandle);
        const settings = useSettingsStore.getState();

        // If already at/past end, reset to beginning before playing
        const { allTicks, currentIndex } = get();
        if (allTicks.length > 0 && currentIndex >= allTicks.length - SYMBOLS.length) {
          const startIdx = Math.min(60 * SYMBOLS.length, allTicks.length - 1);
          set({ currentIndex: startIdx, currentTimestamp: allTicks[startIdx]?.timestamp || null });
        }

        _intervalHandle = setInterval(() => {
          const state = get();
          if (state.currentIndex >= state.allTicks.length - SYMBOLS.length) {
            get().pause();
            return;
          }

          // Advance by number of symbols (one minute = all symbols)
          const nextIndex = Math.min(state.currentIndex + SYMBOLS.length, state.allTicks.length - 1);
          const nextTimestamp = state.allTicks[nextIndex]?.timestamp || null;

          set({ currentIndex: nextIndex, currentTimestamp: nextTimestamp });

          // Run detection on each symbol
          runDetection(nextIndex);
        }, settings.streamingInterval);

        set({ isPlaying: true });
      },

      pause: () => {
        if (_intervalHandle) {
          clearInterval(_intervalHandle);
          _intervalHandle = null;
        }
        set({ isPlaying: false });
      },

      step: () => {
        const state = get();
        if (state.currentIndex >= state.allTicks.length - SYMBOLS.length) return;

        const nextIndex = Math.min(state.currentIndex + SYMBOLS.length, state.allTicks.length - 1);
        const nextTimestamp = state.allTicks[nextIndex]?.timestamp || null;
        set({ currentIndex: nextIndex, currentTimestamp: nextTimestamp });
        runDetection(nextIndex);
      },

      setSelectedSymbol: (selectedSymbol) => set({ selectedSymbol }),
      setTimeWindow: (timeWindow) => set({ timeWindow }),

      reset: () => {
        if (_intervalHandle) clearInterval(_intervalHandle);
        _intervalHandle = null;
        clearTickData();
        const ticks = generateAllTicks();
        const startIdx = Math.min(60 * SYMBOLS.length, ticks.length - 1);
        set({
          allTicks: ticks,
          currentIndex: startIdx,
          isPlaying: false,
          currentTimestamp: ticks[startIdx]?.timestamp || null,
          selectedSymbol: 'ALL',
          timeWindow: '30m',
        });
      },

      getVisibleTicks: () => {
        const { allTicks, currentIndex, selectedSymbol, timeWindow } = get();
        const visibleAll = allTicks.slice(0, currentIndex + 1);

        let windowMinutes = 30;
        if (timeWindow === '2h') windowMinutes = 120;
        if (timeWindow === '1d') windowMinutes = 375;

        const symbolCount = selectedSymbol === 'ALL' ? SYMBOLS.length : 1;
        const windowTicks = windowMinutes * symbolCount;
        const sliceStart = Math.max(0, visibleAll.length - windowTicks);
        const windowed = visibleAll.slice(sliceStart);

        if (selectedSymbol === 'ALL') return windowed;
        return windowed.filter((t) => t.symbol === selectedSymbol);
      },

      getSymbolTicks: (symbol: string) => {
        const { allTicks, currentIndex } = get();
        return allTicks.slice(0, currentIndex + 1).filter((t) => t.symbol === symbol);
      },

      getLatestPrices: () => {
        const { allTicks, currentIndex } = get();
        const map = new Map<string, { price: number; change: number }>();
        const visible = allTicks.slice(0, currentIndex + 1);

        for (const sym of SYMBOLS) {
          const symTicks = visible.filter((t) => t.symbol === sym.symbol);
          if (symTicks.length >= 2) {
            const latest = symTicks[symTicks.length - 1];
            const prev = symTicks[symTicks.length - 2];
            map.set(sym.symbol, {
              price: latest.price,
              change: ((latest.price - prev.price) / prev.price) * 100,
            });
          }
        }
        return map;
      },
    }),
    {
      name: 'bse_demo_streaming',
      partialize: (state) => ({
        currentIndex: state.currentIndex,
        currentTimestamp: state.currentTimestamp,
        selectedSymbol: state.selectedSymbol,
        timeWindow: state.timeWindow,
      }),
    },
  ),
);

function runDetection(currentIndex: number) {
  const { allTicks } = useStreamingStore.getState();
  const settings = useSettingsStore.getState();
  const { addAlert } = useAlertStore.getState();

  for (const sym of SYMBOLS) {
    const symTicks = allTicks.slice(0, currentIndex + 1).filter((t) => t.symbol === sym.symbol);
    const result = detectAnomaly(symTicks, settings);

    if (result) {
      const peer = computePeerComparison(sym.symbol, allTicks, currentIndex, settings.detectionWindow);
      const alertTimestamp = symTicks[symTicks.length - 1]?.timestamp || new Date().toISOString();

      const alert: Alert = {
        id: `ALT-${Date.now()}-${sym.symbol}`,
        timestamp: alertTimestamp,
        symbol: sym.symbol,
        anomalyScore: result.anomalyScore,
        severity: peer.marketWideNote && settings.peerFilterEnabled
          ? (result.severity === 'critical' ? 'high' : result.severity === 'high' ? 'medium' : result.severity)
          : result.severity,
        type: result.type,
        status: 'new',
        drivers: result.drivers,
        baseline: result.baseline,
        current: result.current,
        peerMedianReturn: peer.peerMedianReturn,
        symbolReturn: peer.symbolReturn,
        marketWideNote: settings.peerFilterEnabled ? peer.marketWideNote : undefined,
        analystNotes: '',
        model: {
          version: 'v0.1',
          type: 'baseline+zscore',
          window: `${settings.baselineWindow}m`,
          zCap: settings.zScoreCap,
          threshold: settings.sensitivity === 'low' ? 4.0 : settings.sensitivity === 'medium' ? 3.0 : 2.0,
        },
        recommendedActions: getRecommendedActions(result.type),
      };

      addAlert(alert);
    }
  }
}

function getRecommendedActions(type: string): string[] {
  switch (type) {
    case 'Volume Spike':
      return ['Check news/corporate action', 'Review order book depth', 'Verify block deal records'];
    case 'Price Move':
      return ['Check for pending announcements', 'Review derivative positions', 'Cross-reference with sector movement'];
    case 'Volatility Burst':
      return ['Check for earnings release', 'Review options activity', 'Assess market-wide volatility'];
    default:
      return ['Review alert details'];
  }
}
