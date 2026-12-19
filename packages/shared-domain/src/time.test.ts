import { describe, expect, it } from 'vitest';
import {
  formatAsOf,
  formatChartTick,
  formatShortDate,
  formatLastClose,
  formatMarketDate,
  formatMarketTime,
  formatMarketWeekday,
} from './time';

// Wed, Dec 17 2025, 3:42 PM and 4:00 PM ET (UTC−5).
const t342 = Date.UTC(2025, 11, 17, 20, 42);
const t400 = Date.UTC(2025, 11, 17, 21, 0);

describe('time formatters', () => {
  it('formats in Eastern time', () => {
    expect(formatMarketTime(t342)).toBe('3:42 PM ET');
    expect(formatMarketDate(t342)).toBe('Wed, Dec 17');
    expect(formatMarketWeekday(t342)).toBe('Wed');
    expect(formatAsOf(t342)).toBe('As of 3:42 PM ET');
    expect(formatLastClose(t400)).toBe('Last close · Wed, Dec 17');
    expect(formatLastClose(t400, { withTime: true })).toBe('Last close · Wed, Dec 17, 4:00 PM ET');
  });
  it('returns — for missing values', () => {
    expect(formatAsOf(null)).toBe('—');
    expect(formatLastClose(undefined)).toBe('—');
    expect(formatMarketTime(NaN)).toBe('—');
    expect(formatMarketDate(null)).toBe('—');
    expect(formatMarketWeekday(null)).toBe('—');
  });
});

describe('short dates and chart ticks', () => {
  const t930 = Date.UTC(2025, 11, 17, 14, 30);
  it('formatShortDate', () => {
    expect(formatShortDate(t342)).toBe('Dec 17');
    expect(formatShortDate(null)).toBe('—');
  });
  it('formatChartTick', () => {
    expect(formatChartTick(t930, 'time')).toBe('9:30');
    expect(formatChartTick(t400, 'time')).toBe('4:00');
    expect(formatChartTick(t342, 'day')).toBe('Dec 17');
    expect(formatChartTick(t342, 'month')).toBe('Dec');
    expect(formatChartTick(t342, 'year')).toBe('2025');
    expect(formatChartTick(undefined, 'day')).toBe('—');
  });
});
