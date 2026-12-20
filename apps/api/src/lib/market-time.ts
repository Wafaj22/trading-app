/** US market time helpers (America/New_York). */
export const MARKET_TZ = 'America/New_York';

const parts = new Intl.DateTimeFormat('en-US', {
  timeZone: MARKET_TZ,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

/** ET wall-clock fields for an instant. */
export function etParts(ms: number) {
  const p = Object.fromEntries(parts.formatToParts(ms).map((x) => [x.type, x.value]));
  return {
    year: Number(p.year),
    month: Number(p.month),
    day: Number(p.day),
    hour: Number(p.hour),
    minute: Number(p.minute),
    second: Number(p.second),
  };
}

/** Offset of ET from UTC at an instant, in ms (e.g. -5 h in winter). */
function etOffsetMs(ms: number): number {
  const p = etParts(ms);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(ms / 1000) * 1000;
}

/** Epoch ms of an ET wall-clock time on an ET calendar date. */
export function etTime(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
): number {
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  const first = guess - etOffsetMs(guess);
  // Re-check with the offset at the result (DST edges).
  return guess - etOffsetMs(first);
}

/** "YYYY-MM-DD" of the ET calendar date of an instant. */
export function etDateKey(ms: number): string {
  const p = etParts(ms);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

/** Epoch ms of `hour:minute` ET on the ET calendar date of `ms`. */
export function etTimeOnDateOf(ms: number, hour: number, minute: number): number {
  const p = etParts(ms);
  return etTime(p.year, p.month, p.day, hour, minute);
}

/** Next ET midnight after `ms`. */
export function nextEtMidnight(ms: number): number {
  const p = etParts(ms);
  const nextDay = new Date(Date.UTC(p.year, p.month - 1, p.day + 1));
  return etTime(nextDay.getUTCFullYear(), nextDay.getUTCMonth() + 1, nextDay.getUTCDate(), 0, 0);
}

export const REGULAR_OPEN_MIN = 9 * 60 + 30;
export const REGULAR_CLOSE_MIN = 16 * 60;
