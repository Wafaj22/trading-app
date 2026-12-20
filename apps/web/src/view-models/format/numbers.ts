import { isPresent, MISSING, type Maybe } from './missing';

const MINUS = '\u2212';

const fixed = (v: number, digits: number) =>
  v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });

const sign = (v: number, text: string) => (v > 0 ? `+${text}` : v < 0 ? `${MINUS}${text}` : text);

/** Number of decimals for a USD price: 2 at or above $1, 4 below. */
export const priceDecimals = (v: number) => (v !== 0 && Math.abs(v) < 1 ? 4 : 2);

/** "328.73", "0.5123", "1,204.10". */
export function formatPrice(v: Maybe<number>): string {
  if (!isPresent(v)) return MISSING;
  return fixed(v, priceDecimals(v));
}

/**
 * Signed price change: "+2.16", "−13.35", "0.00". Decimals follow the stock's
 * price (`reference`), so a $0.40 stock shows "+0.0123"; 2 when unknown.
 */
export function formatSignedPrice(v: Maybe<number>, reference?: Maybe<number>): string {
  if (!isPresent(v)) return MISSING;
  const digits = isPresent(reference) ? priceDecimals(reference) : 2;
  return sign(v, fixed(Math.abs(v), digits));
}

/** Signed percent, value already in percent: "+0.66%", "−3.43%", "0.00%"; `digits` defaults to 2. */
export function formatSignedPercent(v: Maybe<number>, digits = 2): string {
  if (!isPresent(v)) return MISSING;
  const text = `${fixed(Math.abs(v), digits)}%`;
  return Number(text.slice(0, -1)) === 0 ? text : sign(v, text);
}

/** Unsigned percent: "0.44%"; `digits` defaults to 2. */
export function formatPercent(v: Maybe<number>, digits = 2): string {
  if (!isPresent(v)) return MISSING;
  return `${v < 0 ? MINUS : ''}${fixed(Math.abs(v), digits)}%`;
}

/** Plain decimal with a true minus: "54.2", "1.71", "−0.80". */
export function formatDecimal(v: Maybe<number>, digits: number): string {
  if (!isPresent(v)) return MISSING;
  return `${v < 0 ? MINUS : ''}${fixed(Math.abs(v), digits)}`;
}

// Decimals per unit follow the design: 48.2M, 257B, 3.31T.
const UNITS = [
  { value: 1e12, suffix: 'T', digits: 2 },
  { value: 1e9, suffix: 'B', digits: 0 },
  { value: 1e6, suffix: 'M', digits: 1 },
  { value: 1e3, suffix: 'K', digits: 1 },
] as const;

/** Compact number: "48.2M", "257B", "3.31T", "950". */
export function formatCompact(v: Maybe<number>): string {
  if (!isPresent(v)) return MISSING;
  const abs = Math.abs(v);
  const prefix = v < 0 ? MINUS : '';
  for (let i = 0; i < UNITS.length; i++) {
    const u = UNITS[i]!;
    if (abs < u.value) continue;
    const text = (abs / u.value).toFixed(u.digits);
    // Rounding up into the next unit (999.96B → 1.00T).
    const up = UNITS[i - 1];
    if (up && Number(text) * u.value >= up.value) {
      return `${prefix}${(abs / up.value).toFixed(up.digits)}${up.suffix}`;
    }
    return `${prefix}${text}${u.suffix}`;
  }
  return `${prefix}${Math.round(abs)}`;
}

export type Tone = 'gain' | 'loss' | 'flat';

/** Colour tone of a change; missing or zero is flat. */
export function changeTone(v: Maybe<number>): Tone {
  if (!isPresent(v) || v === 0) return 'flat';
  return v > 0 ? 'gain' : 'loss';
}
