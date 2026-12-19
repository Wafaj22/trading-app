import { MARKET_TIME_ZONE } from './time';

export type MarketPhase = 'OPEN' | 'PRE' | 'AFTER' | 'CLOSED';

const partsFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: MARKET_TIME_ZONE,
  weekday: 'short',
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
});

/**
 * Market phase from the US Eastern wall clock: pre 4:00–9:30, open 9:30–16:00,
 * after 16:00–20:00, otherwise closed. Weekends, and days the caller marks as
 * not a market day (holidays), are closed.
 */
export function mapClockToPhase(ms: number, isMarketDay = true): MarketPhase {
  const parts = Object.fromEntries(partsFmt.formatToParts(ms).map((p) => [p.type, p.value]));
  if (!isMarketDay || parts.weekday === 'Sat' || parts.weekday === 'Sun') return 'CLOSED';
  const minutes = Number(parts.hour) * 60 + Number(parts.minute);
  if (minutes >= 4 * 60 && minutes < 9 * 60 + 30) return 'PRE';
  if (minutes >= 9 * 60 + 30 && minutes < 16 * 60) return 'OPEN';
  if (minutes >= 16 * 60 && minutes < 20 * 60) return 'AFTER';
  return 'CLOSED';
}
