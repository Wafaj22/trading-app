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
const dateWithYearFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: MARKET_TIME_ZONE,
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
const yearFmt = new Intl.DateTimeFormat('en-US', { timeZone: MARKET_TIME_ZONE, year: 'numeric' });

/** "3:42 PM ET". */
export function formatMarketTime(ms: Maybe<number>): string {
  if (!isPresent(ms)) return MISSING;
  return `${timeFmt.format(ms)} ET`;
}

/** "Wed, Dec 17" this year; "Tue, Jan 11, 2022" in another year (market time zone). */
export function formatMarketDate(ms: Maybe<number>): string {
  if (!isPresent(ms)) return MISSING;
  const sameYear = yearFmt.format(ms) === yearFmt.format(Date.now());
  return (sameYear ? dateFmt : dateWithYearFmt).format(ms);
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

const shortDateFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: MARKET_TIME_ZONE,
  month: 'short',
  day: 'numeric',
});
const clockFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: MARKET_TIME_ZONE,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});
const monthFmt = new Intl.DateTimeFormat('en-US', { timeZone: MARKET_TIME_ZONE, month: 'short' });

/** "Dec 16". */
export function formatShortDate(ms: Maybe<number>): string {
  if (!isPresent(ms)) return MISSING;
  return shortDateFmt.format(ms);
}

export type ChartTickUnit = 'time' | 'day' | 'month' | 'year';

/** Chart axis tick: "9:30" (time), "Dec 17" (day), "Dec" (month), "2025" (year). */
export function formatChartTick(ms: Maybe<number>, unit: ChartTickUnit): string {
  if (!isPresent(ms)) return MISSING;
  switch (unit) {
    case 'time':
      return clockFmt.format(ms).replace(/\s?[AP]M$/, '');
    case 'day':
      return shortDateFmt.format(ms);
    case 'month':
      return monthFmt.format(ms);
    case 'year':
      return yearFmt.format(ms);
  }
}
