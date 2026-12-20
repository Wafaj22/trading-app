import type {
  Candle,
  HistoryResponse,
  MarketPhase,
  MarketStatus,
  Stock,
  StockMetrics,
  StockPrice,
  TimeRange,
} from '@trading/contracts';
import stocksJson from './fixtures/stocks.json';
import { between, round, seededRandom } from './random';

type Sample = {
  price: number | null;
  change: number | null;
  changePercent: number | null;
  volume: number | null;
  marketCap: number | null;
};
type FixtureStock = Stock & { sample?: Sample };

export const STOCKS: Stock[] = (stocksJson as FixtureStock[]).map((s) => ({
  symbol: s.symbol,
  name: s.name,
  exchange: s.exchange,
  tradable: s.tradable,
  fractionable: s.fractionable,
  shortable: s.shortable,
  marginable: s.marginable,
}));
const SAMPLES = new Map(
  (stocksJson as FixtureStock[]).flatMap((s) => (s.sample ? [[s.symbol, s.sample] as const] : [])),
);
const BY_SYMBOL = new Map(STOCKS.map((s) => [s.symbol, s]));

export function findStock(symbol: string): Stock | undefined {
  return BY_SYMBOL.get(symbol.toUpperCase());
}

// ---- Market time (America/New_York) ----

function etOffsetMs(date: Date): number {
  const et = new Date(date.toLocaleString('en-US', { timeZone: 'America/New_York' }));
  const utc = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
  return et.getTime() - utc.getTime();
}

/** Epoch ms of `hour:minute` ET, `days` market days from today. */
function etAt(days: number, hour: number, minute: number, now = new Date()): number {
  const off = etOffsetMs(now);
  const et = new Date(now.getTime() + off);
  et.setUTCHours(hour, minute, 0, 0);
  let left = days;
  while (left > 0 || et.getUTCDay() === 0 || et.getUTCDay() === 6) {
    et.setUTCDate(et.getUTCDate() + 1);
    if (et.getUTCDay() !== 0 && et.getUTCDay() !== 6) left -= 1;
  }
  return et.getTime() - off;
}

export function marketStatus(phase: MarketPhase): MarketStatus {
  const nextChangeAt = {
    OPEN: etAt(0, 16, 0),
    PRE: etAt(0, 9, 30),
    AFTER: etAt(0, 20, 0),
    CLOSED: etAt(1, 4, 0),
  }[phase];
  return { phase, isMarketDay: phase !== 'CLOSED', nextChangeAt };
}

/** Last regular-session close: today 4:00 PM ET, or yesterday's while the session is still open. */
function lastCloseAt(): number {
  const today = etAt(0, 16, 0);
  return today <= Date.now() ? today : today - 24 * 3600_000;
}

// ---- Prices ----

function initialPrice(stock: Stock): StockPrice {
  const sample = SAMPLES.get(stock.symbol);
  const rand = seededRandom(`price:${stock.symbol}`);
  const base = { symbol: stock.symbol, currency: 'USD', lastCloseAt: lastCloseAt() };
  if (sample && sample.price === null) {
    // The design's no-data stock (AMD).
    return {
      ...base,
      price: null,
      previousClose: null,
      change: null,
      changePercent: null,
      volume: null,
      updatedAt: null,
    };
  }
  const price = sample?.price ?? round(Math.exp(between(rand, Math.log(8), Math.log(700))));
  const changePercent = sample?.changePercent ?? round(between(rand, -4, 4));
  const change = sample?.change ?? round((price * changePercent) / (100 + changePercent));
  const volume = sample?.volume ?? Math.round(between(rand, 0.4e6, 60e6));
  return {
    ...base,
    price,
    previousClose: round(price - change),
    change,
    changePercent,
    volume,
    updatedAt: Date.now(),
  };
}

const prices = new Map<string, StockPrice>();

export function getPrice(symbol: string): StockPrice | null {
  const stock = findStock(symbol);
  if (!stock) return null;
  let p = prices.get(stock.symbol);
  if (!p) {
    p = initialPrice(stock);
    prices.set(stock.symbol, p);
  }
  return p;
}

/** One small random-walk tick; returns the new price, or null for a stock without data. */
export function tickPrice(symbol: string): StockPrice | null {
  const p = getPrice(symbol);
  if (!p || p.price === null || p.previousClose === null) return null;
  const price = round(p.price * (1 + (Math.random() - 0.5) * 0.002));
  const change = round(price - p.previousClose);
  const next: StockPrice = {
    ...p,
    price,
    change,
    changePercent: round((change / p.previousClose) * 100),
    volume: (p.volume ?? 0) + Math.round(Math.random() * 5_000),
    updatedAt: Date.now(),
  };
  prices.set(symbol, next);
  return next;
}

// ---- Metrics ----

const DESIGN_METRICS: Record<string, StockMetrics> = {
  NVDA: {
    marketCapitalization: 3.31e12,
    peTTM: 54.2,
    epsTTM: 2.54,
    pbAnnual: 49.8,
    weekHigh52: 153.13,
    weekLow52: 86.62,
    weekPriceReturnDaily52: 58.4,
    beta: 1.71,
    tenDayAverageTradingVolume: 284.6e6,
    threeMonthAverageTradingVolume: 246.2e6,
    dividendYieldIndicatedAnnual: 0.03,
    netProfitMarginTTM: 55.8,
  },
};

/** Null in the "partial metrics" scenario, as in DetailPartial. */
const PARTIAL_NULLS: (keyof StockMetrics)[] = [
  'pbAnnual',
  'weekPriceReturnDaily52',
  'threeMonthAverageTradingVolume',
  'dividendYieldIndicatedAnnual',
  'netProfitMarginTTM',
];

export function getMetrics(symbol: string, partial: boolean): StockMetrics {
  const metrics = DESIGN_METRICS[symbol] ?? generatedMetrics(symbol);
  if (!partial) return metrics;
  return { ...metrics, ...Object.fromEntries(PARTIAL_NULLS.map((k) => [k, null])) };
}

function generatedMetrics(symbol: string): StockMetrics {
  const rand = seededRandom(`metrics:${symbol}`);
  const stock = findStock(symbol);
  const price = getPrice(symbol)?.price ?? null;
  const isEtf = stock?.exchange === 'ARCA';
  const sampleCap = SAMPLES.get(symbol)?.marketCap;
  const eps = isEtf ? null : round(between(rand, -2, 25));
  const ref = price ?? between(rand, 20, 400);
  const avgVolume = Math.round(between(rand, 0.5e6, 80e6));
  return {
    marketCapitalization: isEtf
      ? null
      : (sampleCap ?? Math.round(ref * between(rand, 0.05e9, 8e9))),
    peTTM: eps && eps > 0 && price ? round(price / eps, 1) : null,
    epsTTM: eps,
    pbAnnual: isEtf ? null : round(between(rand, 0.8, 30), 1),
    weekHigh52: round(ref * between(rand, 1.02, 1.6)),
    weekLow52: round(ref * between(rand, 0.5, 0.95)),
    weekPriceReturnDaily52: round(between(rand, -40, 90), 1),
    beta: round(between(rand, 0.4, 2.2)),
    tenDayAverageTradingVolume: avgVolume,
    threeMonthAverageTradingVolume: Math.round(avgVolume * between(rand, 0.7, 1.3)),
    dividendYieldIndicatedAnnual: rand() < 0.4 ? null : round(between(rand, 0.1, 5)),
    netProfitMarginTTM: isEtf ? null : round(between(rand, -15, 45), 1),
  };
}

// ---- History ----

const HISTORY: Record<TimeRange, { count: number; stepSec: number; timeframe: string }> = {
  '1D': { count: 78, stepSec: 5 * 60, timeframe: '5Min' },
  '1W': { count: 35, stepSec: 3600, timeframe: '1Hour' },
  '1M': { count: 22, stepSec: 86_400, timeframe: '1Day' },
  '3M': { count: 63, stepSec: 86_400, timeframe: '1Day' },
  '1Y': { count: 252, stepSec: 86_400, timeframe: '1Day' },
  '5Y': { count: 260, stepSec: 7 * 86_400, timeframe: '1Week' },
};

/** Seeded random walk that ends at the current price. */
export function getHistory(symbol: string, range: TimeRange, empty: boolean): HistoryResponse {
  const { count, stepSec, timeframe } = HISTORY[range];
  const base = { timeframe, timezone: 'America/New_York' };
  const last = getPrice(symbol)?.price ?? null;
  if (empty || last === null) return { ...base, candles: [] };
  const rand = seededRandom(`history:${symbol}:${range}`);
  const vol = range === '1D' ? 0.003 : range === '1W' ? 0.006 : 0.018;
  // Walk backwards from the last close.
  const closes = [last];
  for (let i = 1; i < count; i++) closes.unshift(closes[0]! * (1 + (rand() - 0.5) * 2 * vol));
  const end = Math.floor(Math.min(Date.now(), lastCloseAt() + 4 * 3600_000) / 1000);
  const candles: Candle[] = closes.map((c, i) => {
    const o = i === 0 ? c : closes[i - 1]!;
    const spread = c * vol * rand();
    return {
      t: end - (count - 1 - i) * stepSec,
      o: round(o),
      h: round(Math.max(o, c) + spread),
      l: round(Math.min(o, c) - spread),
      c: round(c),
    };
  });
  return { ...base, candles };
}
