import { describe, expect, it } from 'vitest';
import {
  changeTone,
  formatCompact,
  formatDecimal,
  formatPercent,
  formatPrice,
  formatSignedPercent,
  formatSignedPrice,
  priceDecimals,
} from './numbers';

const M = '—';

describe('price formatters', () => {
  it('uses 2 decimals at or above $1, 4 below', () => {
    expect(priceDecimals(1)).toBe(2);
    expect(priceDecimals(0.99)).toBe(4);
    expect(formatPrice(328.73)).toBe('328.73');
    expect(formatPrice(1204.1)).toBe('1,204.10');
    expect(formatPrice(0.51234)).toBe('0.5123');
  });
  it('signs changes with + and −', () => {
    expect(formatSignedPrice(2.16)).toBe('+2.16');
    expect(formatSignedPrice(-13.35)).toBe('−13.35');
    expect(formatSignedPrice(0)).toBe('0.00');
    expect(formatSignedPrice(0.05, 60.48)).toBe('+0.05');
    expect(formatSignedPrice(-0.0123, 0.4)).toBe('−0.0123');
    expect(formatPrice(0)).toBe('0.00');
    expect(formatSignedPercent(0.66)).toBe('+0.66%');
    expect(formatSignedPercent(-3.43)).toBe('−3.43%');
    expect(formatSignedPercent(0)).toBe('0.00%');
    expect(formatSignedPercent(-0.001)).toBe('0.00%');
    expect(formatPercent(0.44)).toBe('0.44%');
  });
  it('formats K / M / B / T as in the design', () => {
    expect(formatCompact(950)).toBe('950');
    expect(formatCompact(1_500)).toBe('1.5K');
    expect(formatCompact(48_200_000)).toBe('48.2M');
    expect(formatCompact(246_200_000)).toBe('246.2M');
    expect(formatCompact(257_000_000_000)).toBe('257B');
    expect(formatCompact(3_310_000_000_000)).toBe('3.31T');
    expect(formatCompact(999_960_000_000)).toBe('1.00T');
    expect(formatCompact(-2_000_000)).toBe('−2.0M');
  });
  it('returns — for missing values', () => {
    for (const f of [
      formatPrice,
      formatSignedPrice,
      formatSignedPercent,
      formatPercent,
      formatCompact,
    ]) {
      expect(f(null)).toBe(M);
      expect(f(undefined)).toBe(M);
      expect(f(NaN)).toBe(M);
    }
  });
  it('changeTone', () => {
    expect(changeTone(1)).toBe('gain');
    expect(changeTone(-1)).toBe('loss');
    expect(changeTone(0)).toBe('flat');
    expect(changeTone(null)).toBe('flat');
  });
});

describe('digits options', () => {
  it('formats percents with chosen decimals', () => {
    expect(formatSignedPercent(58.43, 1)).toBe('+58.4%');
    expect(formatPercent(55.84, 1)).toBe('55.8%');
    expect(formatPercent(null, 1)).toBe(M);
  });
  it('formatDecimal', () => {
    expect(formatDecimal(54.23, 1)).toBe('54.2');
    expect(formatDecimal(-0.8, 2)).toBe('−0.80');
    expect(formatDecimal(Number.NaN, 1)).toBe(M);
  });
});
