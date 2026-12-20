import type { StockPrice } from '@trading/contracts';

const round = (v: number, digits = 4) => Math.round(v * 10 ** digits) / 10 ** digits;

/** Recomputes a price after a live trade; change and percent against `previousClose`. */
export function applyTrade(
  prev: StockPrice,
  trade: { price: number; size: number; timestamp: number },
): StockPrice {
  const change = prev.previousClose !== null ? round(trade.price - prev.previousClose) : null;
  return {
    ...prev,
    price: trade.price,
    change,
    changePercent:
      change !== null && prev.previousClose ? round((change / prev.previousClose) * 100) : null,
    volume: prev.volume !== null ? prev.volume + trade.size : null,
    updatedAt: trade.timestamp,
  };
}

/** True when `next` may replace `prev`: same or newer `updatedAt`. */
export function isSameOrNewer(prev: StockPrice | null, next: StockPrice): boolean {
  if (!prev || prev.updatedAt === null) return true;
  return next.updatedAt !== null && next.updatedAt >= prev.updatedAt;
}
