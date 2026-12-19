import type { Candle, TimeRange } from '@trading/contracts';
import { changeTone, formatChartTick, type ChartTickUnit, type Tone } from '@trading/shared-domain';

/** `time` is Unix seconds, as Lightweight Charts expects. */
export type ChartPoint = { time: number; value: number };

export type ChartVM = {
  points: ChartPoint[];
  tone: Tone;
  /** Evenly spaced axis labels under the chart ("9:30" … "4:00"). */
  axisLabels: string[];
  ariaLabel: string;
  isEmpty: boolean;
};

export const RANGE_LABELS: Record<TimeRange, string> = {
  '1D': '1 day',
  '1W': '1 week',
  '1M': '1 month',
  '3M': '3 month',
  '1Y': '1 year',
  '5Y': '5 year',
};

const TICK_UNIT: Record<TimeRange, ChartTickUnit> = {
  '1D': 'time',
  '1W': 'day',
  '1M': 'day',
  '3M': 'month',
  '1Y': 'month',
  '5Y': 'year',
};

const AXIS_COUNT = 6;

function axisLabels(candles: Candle[], range: TimeRange): string[] {
  if (candles.length < 2) return [];
  const n = Math.min(AXIS_COUNT, candles.length);
  return Array.from({ length: n }, (_, i) => {
    const c = candles[Math.round((i * (candles.length - 1)) / (n - 1))]!;
    return formatChartTick(c.t * 1000, TICK_UNIT[range]);
  });
}

/** Close prices for the line chart, tone from first to last close. */
export function toChartVM(symbol: string, candles: Candle[], range: TimeRange): ChartVM {
  const sorted = [...candles].sort((a, b) => a.t - b.t);
  const points = sorted.map((c) => ({ time: c.t, value: c.c }));
  const first = points[0]?.value;
  const last = points.at(-1)?.value;
  const tone = first !== undefined && last !== undefined ? changeTone(last - first) : 'flat';
  const trend = tone === 'gain' ? 'rising' : tone === 'loss' ? 'falling' : 'flat';
  const isEmpty = points.length === 0;
  return {
    points,
    tone,
    axisLabels: axisLabels(sorted, range),
    ariaLabel: isEmpty
      ? `${symbol} ${RANGE_LABELS[range]} price chart, no data`
      : `${symbol} ${RANGE_LABELS[range]} price chart, ${trend}`,
    isEmpty,
  };
}
