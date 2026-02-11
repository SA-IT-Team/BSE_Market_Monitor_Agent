import { Tick } from '../types';

function median(arr: number[]): number {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export interface PeerResult {
  peerMedianReturn: number;
  symbolReturn: number;
  marketWideNote?: string;
}

/**
 * Compare a symbol's recent return against peer median.
 * If peers also show elevated returns, flag as market-wide.
 */
export function computePeerComparison(
  symbol: string,
  allTicks: Tick[],
  currentIndex: number,
  detectionWindow: number,
): PeerResult {
  // Get all unique symbols
  const symbols = [...new Set(allTicks.map((t) => t.symbol))];

  // Get ticks at current timestamp
  const currentTimestamp = allTicks[currentIndex]?.timestamp;
  if (!currentTimestamp) return { peerMedianReturn: 0, symbolReturn: 0 };

  const peerReturns: number[] = [];
  let symbolReturn = 0;

  for (const sym of symbols) {
    const symTicks = allTicks
      .filter((t) => t.symbol === sym && t.timestamp <= currentTimestamp)
      .slice(-detectionWindow - 1);

    if (symTicks.length < 2) continue;

    const firstPrice = symTicks[0].price;
    const lastPrice = symTicks[symTicks.length - 1].price;
    const ret = (lastPrice - firstPrice) / firstPrice;

    if (sym === symbol) {
      symbolReturn = ret;
    } else {
      peerReturns.push(Math.abs(ret));
    }
  }

  const peerMedianReturn = median(peerReturns);
  const absSymReturn = Math.abs(symbolReturn);

  let marketWideNote: string | undefined;
  // If peer median is also elevated (> 1% in detection window), flag
  if (peerMedianReturn > 0.01 && absSymReturn < peerMedianReturn * 2) {
    marketWideNote = 'Market-wide move likely — peer median return also elevated';
  }

  return {
    peerMedianReturn: Math.round(peerMedianReturn * 10000) / 10000,
    symbolReturn: Math.round(symbolReturn * 10000) / 10000,
    marketWideNote,
  };
}
