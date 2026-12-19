import { isPresent, MISSING, type Maybe } from './missing';

export const MARKET_TIME_ZONE = 'America/New_York';

const timeFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: MARKET_TIME_ZONE,
  hour: 'numeric',
  minute: '2-digit',
});
const dateFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: MARKET_TIME_ZONE,
  weekday: 'short',
  month: 'short',
  day: 'numeric',
});

/** "3:42 PM ET". */
export function formatMarketTime(ms: Maybe<number>): string {
  if (!isPresent(ms)) return MISSING;
  return `${timeFmt.format(ms)} ET`;
}

/** "Wed, Dec 17". */
export function formatMarketDate(ms: Maybe<number>): string {
  if (!isPresent(ms)) return MISSING;
  return dateFmt.format(ms);
}

/** "As of 3:42 PM ET". */
export function formatAsOf(ms: Maybe<number>): string {
  if (!isPresent(ms)) return MISSING;
  return `As of ${formatMarketTime(ms)}`;
}

/** "Last close · Wed, Dec 17", or with time "Last close · Wed, Dec 17, 4:00 PM ET". */
export function formatLastClose(ms: Maybe<number>, opts: { withTime?: boolean } = {}): string {
  if (!isPresent(ms)) return MISSING;
  const date = `Last close · ${formatMarketDate(ms)}`;
  return opts.withTime ? `${date}, ${formatMarketTime(ms)}` : date;
}

const weekdayFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: MARKET_TIME_ZONE,
  weekday: 'short',
});

/** "Mon". */
export function formatMarketWeekday(ms: Maybe<number>): string {
  if (!isPresent(ms)) return MISSING;
  return weekdayFmt.format(ms);
}
