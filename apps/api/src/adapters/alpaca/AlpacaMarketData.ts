import { Candle, type MarketStatus, type StockPrice } from '@trading/contracts';
import { z } from 'zod';
import { deadlineFromNow, fetchJson } from '../../lib/http';
import type { MarketDataProvider, Timeframe } from '../../ports';
import { toClockStatus, ClockResponse } from './clock';
import { hasRecentTrade, SnapshotsResponse, toStockPrice } from './snapshot';

export type AlpacaRestConfig = {
  keyId: string;
  secretKey: string;
  dataUrl: string;
  tradingUrl: string;
};

const BarsResponse = z.object({
  bars: z
    .array(z.object({ t: z.string(), o: z.number(), h: z.number(), l: z.number(), c: z.number() }))
    .nullable(),
  next_page_token: z.string().nullish(),
});

const SNAPSHOT_BATCH = 100;
const MAX_BAR_PAGES = 10;

/** Alpaca market data (IEX feed) and trading clock. */
export class AlpacaMarketData implements MarketDataProvider {
  constructor(
    private readonly config: AlpacaRestConfig,
    private readonly now: () => number = Date.now,
  ) {}

  private get(
    base: string,
    path: string,
    params: Record<string, string>,
    deadline: number = deadlineFromNow(),
  ): Promise<unknown> {
    const url = new URL(path, base);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    return fetchJson(url, {
      provider: 'alpaca',
      deadline,
      headers: {
        'APCA-API-KEY-ID': this.config.keyId,
        'APCA-API-SECRET-KEY': this.config.secretKey,
      },
    });
  }

  async getLatestPrices(symbols: string[]): Promise<StockPrice[]> {
    const out: StockPrice[] = [];
    const deadline = deadlineFromNow();
    for (let i = 0; i < symbols.length; i += SNAPSHOT_BATCH) {
      const batch = symbols.slice(i, i + SNAPSHOT_BATCH);
      const raw = await this.get(
        this.config.dataUrl,
        '/v2/stocks/snapshots',
        {
          symbols: batch.join(','),
          feed: 'iex',
        },
        deadline,
      );
      const snaps = SnapshotsResponse.parse(raw);
      const now = this.now();
      for (const symbol of batch) {
        const snap = snaps[symbol];
        // No snapshot, or a stale one (no trade in 30 days): the symbol has no price.
        if (snap && hasRecentTrade(snap, now)) out.push(toStockPrice(symbol, snap, now));
      }
    }
    return out;
  }

  async getBars(symbol: string, timeframe: Timeframe, from: number, to: number): Promise<Candle[]> {
    const candles: Candle[] = [];
    const deadline = deadlineFromNow();
    let pageToken: string | undefined;
    for (let page = 0; page < MAX_BAR_PAGES; page++) {
      const raw = await this.get(
        this.config.dataUrl,
        `/v2/stocks/${encodeURIComponent(symbol)}/bars`,
        {
          timeframe,
          start: new Date(from).toISOString(),
          end: new Date(to).toISOString(),
          feed: 'iex',
          adjustment: 'split',
          sort: 'asc',
          limit: '10000',
          ...(pageToken ? { page_token: pageToken } : {}),
        },
        deadline,
      );
      const res = BarsResponse.parse(raw);
      for (const b of res.bars ?? []) {
        candles.push(
          Candle.parse({ t: Math.floor(Date.parse(b.t) / 1000), o: b.o, h: b.h, l: b.l, c: b.c }),
        );
      }
      if (!res.next_page_token) break;
      pageToken = res.next_page_token;
    }
    return candles;
  }

  async getClock(): Promise<MarketStatus> {
    const raw = await this.get(this.config.tradingUrl, '/v3/clock', { markets: 'NYSE' });
    return toClockStatus(ClockResponse.parse(raw), this.now());
  }
}
