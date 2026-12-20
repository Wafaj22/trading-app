import { MarketStatus, type MarketPhase } from '@trading/contracts';
import { z } from 'zod';
import { etParts, etTime } from '../../lib/market-time';

/**
 * Alpaca `GET /v3/clock?markets=NYSE`. Checked against the real API (Dec 2026): `phase` is one of
 * `pre` (04:00–09:30 ET), `core` (09:30–16:00), `post` (16:00–20:00), `overnight` (20:00–04:00)
 * or `closed` (weekends, holidays), and `phase_until` is when it ends.
 */
const Clock = z.object({
  is_market_day: z.boolean(),
  next_market_open: z.string(),
  next_market_close: z.string(),
  phase: z.string(),
  phase_until: z.string().nullish(),
});
export const ClockResponse = z.object({ clocks: z.array(Clock).min(1) });
export type ClockResponse = z.infer<typeof ClockResponse>;

const PHASES: Record<string, MarketPhase> = {
  pre: 'PRE',
  core: 'OPEN',
  post: 'AFTER',
  overnight: 'CLOSED',
  closed: 'CLOSED',
};

/** 04:00 ET (pre-market start) on the ET date of an instant. */
function preMarketStartOn(ms: number): number {
  const p = etParts(ms);
  return etTime(p.year, p.month, p.day, 4, 0);
}

/**
 * Maps the reported session directly. `nextChangeAt` is when our phase changes: `phase_until`,
 * except `closed`, whose `phase_until` is the overnight start (still CLOSED for us); then it is
 * pre-market on the next market day. Unknown phase strings are derived from the market times.
 */
export function toClockStatus(raw: ClockResponse, now: number): MarketStatus {
  const c = raw.clocks[0]!;
  const until = c.phase_until ? Date.parse(c.phase_until) : null;
  const nextOpen = Date.parse(c.next_market_open);
  const nextClose = Date.parse(c.next_market_close);
  const phase = PHASES[c.phase] ?? derivePhase(now, nextOpen, nextClose);
  const nextChangeAt =
    c.phase === 'closed' || until === null
      ? phase === 'OPEN'
        ? nextClose
        : preMarketStartOn(nextOpen) > now
          ? preMarketStartOn(nextOpen)
          : nextOpen
      : until;
  return MarketStatus.parse({ phase, isMarketDay: c.is_market_day, nextChangeAt });
}

/** Fallback when Alpaca reports a phase we don't know. */
function derivePhase(now: number, nextOpen: number, nextClose: number): MarketPhase {
  if (nextClose < nextOpen) return 'OPEN'; // the session that closes next has already opened
  const minutes = etParts(now).hour * 60 + etParts(now).minute;
  const sameDayOpen = etParts(nextOpen).day === etParts(now).day;
  if (sameDayOpen && minutes >= 4 * 60) return 'PRE';
  if (minutes >= 16 * 60 && minutes < 20 * 60) return 'AFTER';
  return 'CLOSED';
}
