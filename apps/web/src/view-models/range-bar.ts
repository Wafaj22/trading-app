import type { StockMetrics } from '@trading/contracts';
import { formatPrice, isPresent, type Maybe } from '@trading/shared-domain';
import { display, type DisplayText } from './display';

export type RangeBarVM = {
  lowLabel: string;
  highLabel: string;
  lowText: DisplayText;
  highText: DisplayText;
  /** Marker position, 0–100; null hides the marker and fill. */
  positionPercent: number | null;
  /** Screen-reader summary. */
  ariaLabel: string;
};

/** 52-week range with the current price as a marker. */
export function toRangeBarVM(m: StockMetrics, price: Maybe<number>): RangeBarVM {
  const low = m.weekLow52;
  const high = m.weekHigh52;
  const lowText = display(formatPrice(low));
  const highText = display(formatPrice(high));
  let positionPercent: number | null = null;
  if (isPresent(low) && isPresent(high) && isPresent(price) && high > low) {
    const raw = ((price - low) / (high - low)) * 100;
    positionPercent = Math.round(Math.min(100, Math.max(0, raw)) * 10) / 10;
  }
  const range =
    isPresent(low) && isPresent(high)
      ? `52-week range ${lowText.text} to ${highText.text}`
      : '52-week range not available';
  return {
    lowLabel: '52W low',
    highLabel: '52W high',
    lowText,
    highText,
    positionPercent,
    ariaLabel:
      positionPercent === null
        ? range
        : `${range}, current price at ${Math.round(positionPercent)}%`,
  };
}
