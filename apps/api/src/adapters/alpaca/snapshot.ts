import { StockPrice } from '@trading/contracts';
import { z } from 'zod';
import { etParts, etTime } from '../../lib/market-time';

const Bar = z.object({
  t: z.string(),
  o: z.number(),
  h: z.number(),
  l: z.number(),
  c: z.number(),
  v: z.number(),
});
const Snapshot = z.object({
  latestTrade: z.object({ t: z.string(), p: z.number() }).nullish(),
  dailyBar: Bar.nullish(),
  prevDailyBar: Bar.nullish(),
});
export const SnapshotsResponse = z.record(z.string(), Snapshot.nullable());
export type Snapshot = z.infer<typeof Snapshot>;

/** A snapshot whose latest trade is older than this counts as no data (IEX can be years stale). */
export const STALE_TRADE_MS = 30 * 86_400_000;

/** True when the snapshot has a latest trade from the last 30 days. */
export function hasRecentTrade(snap: Snapshot, now: number): boolean {
  const t = snap.latestTrade ? Date.parse(snap.latestTrade.t) : NaN;
  return Number.isFinite(t) && now - t <= STALE_TRADE_MS;
}

const round = (v: number, digits = 4) => Math.round(v * 10 ** digits) / 10 ** digits;

/** 4:00 PM ET on the ET calendar date of a daily bar's timestamp. */
function sessionCloseOf(barTime: string): number {
  const p = etParts(Date.parse(barTime));
  return etTime(p.year, p.month, p.day, 16, 0);
}

/**
 * Snapshot → contract price. Price from the latest trade, previous close from the previous daily
 * bar, volume from today's daily bar. Missing values stay null. Snapshots are not split-adjusted.
 */
export function toStockPrice(symbol: string, snap: Snapshot, now: number): StockPrice {
  const price = snap.latestTrade?.p ?? null;
  const previousClose = snap.prevDailyBar?.c ?? null;
  const change = price !== null && previousClose !== null ? round(price - previousClose) : null;
  const changePercent =
    change !== null && previousClose ? round((change / previousClose) * 100) : null;
  // Last regular close: the daily bar's session if it has closed, else the previous one.
  const dailyClose = snap.dailyBar ? sessionCloseOf(snap.dailyBar.t) : null;
  const prevClose = snap.prevDailyBar ? sessionCloseOf(snap.prevDailyBar.t) : null;
  const lastCloseAt = dailyClose !== null && dailyClose <= now ? dailyClose : prevClose;
  return StockPrice.parse({
    symbol,
    currency: 'USD',
    price,
    previousClose,
    change,
    changePercent,
    volume: snap.dailyBar?.v ?? null,
    updatedAt: snap.latestTrade ? Date.parse(snap.latestTrade.t) : null,
    lastCloseAt,
  });
}
