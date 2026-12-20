import type {
  Candle,
  HistoryResponse,
  MarketStatus,
  StockDetails,
  StockMetrics,
  StockPage,
  TimeRange,
} from '@trading/contracts';
import { TtlCache } from '../lib/ttl-cache';
import {
  etDateKey,
  etTimeOnDateOf,
  MARKET_TZ,
  nextEtMidnight,
  REGULAR_CLOSE_MIN,
  REGULAR_OPEN_MIN,
} from '../lib/market-time';
import type { Logger } from '../logger';
import type { MarketDataProvider, MetricsProvider, Timeframe } from '../ports';
import {
  type CatalogueQuery,
  type StocksRepository,
  UnknownCursorError,
} from '../repositories/stocks';
import { HttpError, notFound, upstreamError } from './errors';
import type { LiveFeedService } from './LiveFeedService';

const DAY_MS = 86_400_000;
const CLOCK_TTL_MS = 60_000;

type RangeSpec = {
  timeframe: Timeframe;
  lookbackMs: number;
  /** Bar length in ms, for intraday ranges (bars outside 09:30–16:00 ET are dropped). */
  intradayBarMs?: number;
  /** Keep only the last session (1D). */
  lastSession?: boolean;
  ttlMs: number;
};

/** Chart ranges (see BACKEND.md). 1M uses daily bars, as the mock. */
export const RANGES: Record<TimeRange, RangeSpec> = {
  '1D': {
    timeframe: '5Min',
    lookbackMs: 7 * DAY_MS,
    intradayBarMs: 5 * 60_000,
    lastSession: true,
    ttlMs: 60_000,
  },
  '1W': { timeframe: '1Hour', lookbackMs: 7 * DAY_MS, intradayBarMs: 3_600_000, ttlMs: 5 * 60_000 },
  '1M': { timeframe: '1Day', lookbackMs: 31 * DAY_MS, ttlMs: 3_600_000 },
  '3M': { timeframe: '1Day', lookbackMs: 92 * DAY_MS, ttlMs: 3_600_000 },
  '1Y': { timeframe: '1Day', lookbackMs: 366 * DAY_MS, ttlMs: 3_600_000 },
  '5Y': { timeframe: '1Week', lookbackMs: 5 * 366 * DAY_MS, ttlMs: 3_600_000 },
};

/** Keeps intraday bars that overlap the regular session; for 1D only the last session. */
export function shapeCandles(candles: Candle[], spec: RangeSpec): Candle[] {
  if (!spec.intradayBarMs) return candles;
  const barMs = spec.intradayBarMs;
  const inSession = candles.filter((c) => {
    const start = c.t * 1000;
    const open = etTimeOnDateOf(start, Math.floor(REGULAR_OPEN_MIN / 60), REGULAR_OPEN_MIN % 60);
    const close = etTimeOnDateOf(start, REGULAR_CLOSE_MIN / 60, 0);
    return start + barMs > open && start < close;
  });
  if (!spec.lastSession || !inSession.length) return inSession;
  const lastDay = etDateKey(inSession[inSession.length - 1]!.t * 1000);
  return inSession.filter((c) => etDateKey(c.t * 1000) === lastDay);
}

const EMPTY_METRICS: StockMetrics = {
  marketCapitalization: null,
  peTTM: null,
  epsTTM: null,
  pbAnnual: null,
  weekHigh52: null,
  weekLow52: null,
  weekPriceReturnDaily52: null,
  beta: null,
  tenDayAverageTradingVolume: null,
  threeMonthAverageTradingVolume: null,
  dividendYieldIndicatedAnnual: null,
  netProfitMarginTTM: null,
};

type Deps = {
  stocks: StocksRepository;
  provider: MarketDataProvider;
  metrics: MetricsProvider;
  liveFeed: LiveFeedService;
  log: Logger;
  now?: () => number;
};

/** Catalogue, detail, history, key stats and the market clock. */
export class MarketService {
  private readonly now: () => number;
  private readonly clockCache: TtlCache<MarketStatus>;
  private readonly historyCache: TtlCache<HistoryResponse>;
  private readonly metricsCache: TtlCache<StockMetrics>;
  private lastStatus: MarketStatus | null = null;
  private lastRefreshAt = 0;

  constructor(private readonly deps: Deps) {
    this.now = deps.now ?? Date.now;
    this.clockCache = new TtlCache(1, this.now);
    this.historyCache = new TtlCache(2_000, this.now);
    this.metricsCache = new TtlCache(2_000, this.now);
  }

  async listStocks(query: CatalogueQuery): Promise<StockPage> {
    let page;
    try {
      page = await this.deps.stocks.page(query);
    } catch (e) {
      if (e instanceof UnknownCursorError)
        throw new HttpError(400, 'INVALID_QUERY', 'Unknown cursor');
      throw e;
    }
    const prices = await this.deps.liveFeed.getPrices(
      page.items.map((s) => s.symbol),
      { strict: true },
    );
    return {
      items: page.items.map((s) => ({ ...s, price: prices.get(s.symbol) ?? null })),
      nextCursor: page.hasMore ? page.items[page.items.length - 1]!.symbol : null,
      hasMore: page.hasMore,
    };
  }

  /** The symbols that exist in the catalogue, in the given order. */
  async knownSymbols(symbols: string[]): Promise<string[]> {
    const known = await this.deps.stocks.existing(symbols);
    return symbols.filter((s) => known.has(s));
  }

  private async requireStock(symbol: string) {
    const stock = await this.deps.stocks.find(symbol);
    if (!stock) throw notFound();
    return stock;
  }

  async getStock(symbol: string): Promise<StockDetails> {
    const stock = await this.requireStock(symbol);
    const prices = await this.deps.liveFeed.getPrices([stock.symbol], { strict: true });
    return { stock, price: prices.get(stock.symbol) ?? null };
  }

  /** Cached until the next ET midnight; all-null when the provider has nothing. */
  async getMetrics(symbol: string): Promise<StockMetrics> {
    const stock = await this.requireStock(symbol);
    return this.guard(() =>
      this.metricsCache.getOrLoad(stock.symbol, async () => ({
        value: (await this.deps.metrics.getMetrics(stock.symbol)) ?? EMPTY_METRICS,
        expiresAt: nextEtMidnight(this.now()),
      })),
    );
  }

  async getHistory(symbol: string, range: TimeRange): Promise<HistoryResponse> {
    const stock = await this.requireStock(symbol);
    const spec = RANGES[range];
    return this.guard(() =>
      this.historyCache.getOrLoad(`${stock.symbol}:${range}`, async () => {
        const to = this.now();
        const bars = await this.deps.provider.getBars(
          stock.symbol,
          spec.timeframe,
          to - spec.lookbackMs,
          to,
        );
        return {
          value: {
            candles: shapeCandles(bars, spec),
            timeframe: spec.timeframe,
            timezone: MARKET_TZ,
          },
          expiresAt: to + spec.ttlMs,
        };
      }),
    );
  }

  /** Cached 60 s, or until `nextChangeAt` if that comes first. */
  async getMarketStatus(): Promise<MarketStatus> {
    const status = await this.guard(() =>
      this.clockCache.getOrLoad('clock', async () => {
        const value = await this.deps.provider.getClock();
        const now = this.now();
        const expiresAt = Math.min(now + CLOCK_TTL_MS, value.nextChangeAt ?? Infinity);
        return { value, expiresAt: Math.max(expiresAt, now + 1_000) };
      }),
    );
    this.lastStatus = status;
    return status;
  }

  /** Last known phase is OPEN (for live trades); refreshes the clock in the background. */
  isMarketOpen(): boolean {
    const s = this.lastStatus;
    const now = this.now();
    const expired = !s || (s.nextChangeAt !== null && s.nextChangeAt <= now);
    if (expired && now - this.lastRefreshAt > 10_000) {
      this.lastRefreshAt = now;
      this.getMarketStatus().catch((err: Error) =>
        this.deps.log.warn({ err: err.message }, 'clock refresh failed'),
      );
    }
    return s?.phase === 'OPEN';
  }

  private async guard<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (e) {
      if (e instanceof HttpError) throw e;
      this.deps.log.warn({ err: (e as Error).message }, 'provider call failed');
      throw upstreamError();
    }
  }
}
