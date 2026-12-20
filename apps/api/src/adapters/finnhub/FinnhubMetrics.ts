import { StockMetrics } from '@trading/contracts';
import { z } from 'zod';
import { fetchJson } from '../../lib/http';
import type { MetricsProvider } from '../../ports';

export type FinnhubConfig = { apiKey: string; url: string };

const Response = z.object({ metric: z.record(z.string(), z.unknown()).nullish() });

const MILLION = 1e6;

/** Contract field ← Finnhub field, with the factor to the mock's units (full USD, full shares). */
const FIELDS: Record<keyof StockMetrics, [string, number]> = {
  marketCapitalization: ['marketCapitalization', MILLION],
  peTTM: ['peTTM', 1],
  epsTTM: ['epsTTM', 1],
  pbAnnual: ['pbAnnual', 1],
  weekHigh52: ['52WeekHigh', 1],
  weekLow52: ['52WeekLow', 1],
  weekPriceReturnDaily52: ['52WeekPriceReturnDaily', 1],
  beta: ['beta', 1],
  tenDayAverageTradingVolume: ['10DayAverageTradingVolume', MILLION],
  threeMonthAverageTradingVolume: ['3MonthAverageTradingVolume', MILLION],
  dividendYieldIndicatedAnnual: ['dividendYieldIndicatedAnnual', 1],
  netProfitMarginTTM: ['netProfitMarginTTM', 1],
};

/** Finnhub `metric` object → contract metrics; anything missing or not a finite number is null. */
export function toStockMetrics(metric: Record<string, unknown>): StockMetrics {
  const out = Object.fromEntries(
    Object.entries(FIELDS).map(([key, [field, factor]]) => {
      const v = metric[field];
      return [key, typeof v === 'number' && Number.isFinite(v) ? v * factor : null];
    }),
  );
  return StockMetrics.parse(out);
}

export class FinnhubMetrics implements MetricsProvider {
  constructor(private readonly config: FinnhubConfig) {}

  async getMetrics(symbol: string): Promise<StockMetrics | null> {
    const url = new URL(`${this.config.url}/stock/metric`);
    url.searchParams.set('symbol', symbol);
    url.searchParams.set('metric', 'all');
    // Token in a header so it never appears in a URL.
    const raw = await fetchJson(url, {
      provider: 'finnhub',
      headers: { 'X-Finnhub-Token': this.config.apiKey },
    });
    const metric = Response.parse(raw).metric;
    if (!metric || Object.keys(metric).length === 0) return null;
    return toStockMetrics(metric);
  }
}
