import { MAX_VISIBLE_SYMBOLS, type StockPrice } from '@trading/contracts';
import type { Logger } from '../logger';
import type { MarketDataProvider, MarketStream, Trade } from '../ports';
import { upstreamError } from './errors';
import { applyTrade, isSameOrNewer } from './prices';

/** Snapshot prices of symbols that are not streamed are refreshed after this long. */
const SNAPSHOT_MAX_AGE_MS = 30_000;

type Entry = { price: StockPrice | null; fetchedAt: number };

type Deps = {
  provider: MarketDataProvider;
  stream: MarketStream;
  /** Whether the regular session is open now (trades are applied only then). */
  isMarketOpen: () => boolean;
  log: Logger;
  now?: () => number;
  maxSymbols?: number;
};

/**
 * One upstream trades connection shared by all clients. The streamed set holds at most 30
 * symbols, ordered by last request (LRU). Keeps the latest price per symbol.
 */
export class LiveFeedService {
  private readonly provider: MarketDataProvider;
  private readonly stream: MarketStream;
  private readonly isMarketOpen: () => boolean;
  private readonly log: Logger;
  private readonly now: () => number;
  private readonly maxSymbols: number;

  private readonly prices = new Map<string, Entry>();
  private readonly clients = new Map<string, Set<string>>();
  /** Symbol → last request tick (higher = more recent). */
  private readonly recency = new Map<string, number>();
  private tick = 0;
  private readonly streamed = new Set<string>();
  private connected = false;
  private readonly priceListeners = new Set<(p: StockPrice) => void>();
  private readonly upstreamListeners = new Set<(c: boolean) => void>();
  private readonly unsubscribers: (() => void)[] = [];

  constructor(deps: Deps) {
    this.provider = deps.provider;
    this.stream = deps.stream;
    this.isMarketOpen = deps.isMarketOpen;
    this.log = deps.log;
    this.now = deps.now ?? Date.now;
    this.maxSymbols = deps.maxSymbols ?? MAX_VISIBLE_SYMBOLS;
    this.unsubscribers.push(
      this.stream.onTrade((t) => this.handleTrade(t)),
      this.stream.onConnectionChange((c) => {
        this.connected = c;
        this.log.info({ connected: c, symbols: this.streamed.size }, 'upstream connection');
        this.upstreamListeners.forEach((l) => l(c));
      }),
    );
  }

  start(): void {
    this.stream.connect();
  }

  stop(): void {
    this.unsubscribers.forEach((u) => u());
    this.stream.close();
  }

  get upstreamConnected(): boolean {
    return this.connected;
  }

  get streamedSymbols(): string[] {
    return [...this.streamed];
  }

  onPrice(cb: (p: StockPrice) => void): () => void {
    this.priceListeners.add(cb);
    return () => this.priceListeners.delete(cb);
  }

  onUpstream(cb: (connected: boolean) => void): () => void {
    this.upstreamListeners.add(cb);
    return () => this.upstreamListeners.delete(cb);
  }

  /**
   * Sets what one client watches, most important first (detail, then visible rows).
   * Every listed symbol counts as just requested.
   */
  setClientSymbols(clientId: string, symbols: string[]): void {
    for (let i = symbols.length - 1; i >= 0; i--) this.recency.set(symbols[i]!, ++this.tick);
    this.clients.set(clientId, new Set(symbols));
    this.sync();
  }

  removeClient(clientId: string): void {
    if (this.clients.delete(clientId)) this.sync();
  }

  /** Brings the upstream set to the most recently requested wanted symbols, in one change each way. */
  private sync(): void {
    const wanted = new Set<string>();
    for (const set of this.clients.values()) set.forEach((s) => wanted.add(s));
    for (const s of this.recency.keys()) if (!wanted.has(s)) this.recency.delete(s);
    const next = new Set(
      [...wanted]
        .sort((a, b) => (this.recency.get(b) ?? 0) - (this.recency.get(a) ?? 0))
        .slice(0, this.maxSymbols),
    );
    const added = [...next].filter((s) => !this.streamed.has(s));
    const removed = [...this.streamed].filter((s) => !next.has(s));
    if (removed.length) {
      removed.forEach((s) => this.streamed.delete(s));
      this.stream.unsubscribe(removed);
    }
    if (added.length) {
      added.forEach((s) => this.streamed.add(s));
      this.stream.subscribe(added);
    }
    if (added.length || removed.length) {
      this.log.debug(
        { added: added.length, removed: removed.length, streamed: this.streamed.size },
        'live set',
      );
    }
  }

  private handleTrade(t: Trade): void {
    if (!this.isMarketOpen() || !Number.isFinite(t.timestamp)) return;
    const prev = this.prices.get(t.symbol)?.price;
    // Without a snapshot there is no previous close to compute the change against.
    if (!prev || (prev.updatedAt !== null && t.timestamp < prev.updatedAt)) return;
    const next = applyTrade(prev, t);
    this.prices.set(t.symbol, { price: next, fetchedAt: this.prices.get(t.symbol)!.fetchedAt });
    this.priceListeners.forEach((l) => l(next));
  }

  /**
   * Latest prices; snapshots for symbols not cached (or stale and not streamed).
   * `strict`: a failed snapshot call throws unless every symbol has a cached price.
   */
  async getPrices(
    symbols: string[],
    { strict }: { strict: boolean },
  ): Promise<Map<string, StockPrice | null>> {
    const now = this.now();
    const live = (s: string) => this.connected && this.streamed.has(s) && this.isMarketOpen();
    const stale = symbols.filter((s) => {
      const e = this.prices.get(s);
      return !e || (!live(s) && now - e.fetchedAt > SNAPSHOT_MAX_AGE_MS);
    });
    if (stale.length) {
      try {
        const fresh = await this.provider.getLatestPrices(stale);
        const bySymbol = new Map(fresh.map((p) => [p.symbol, p]));
        for (const s of stale) {
          const p = bySymbol.get(s) ?? null;
          const prev = this.prices.get(s)?.price ?? null;
          const keep = p === null ? prev : isSameOrNewer(prev, p) ? p : prev;
          this.prices.set(s, { price: keep, fetchedAt: now });
        }
      } catch (err) {
        this.log.warn(
          { err: (err as Error).message, symbols: stale.length },
          'snapshot fetch failed',
        );
        if (strict && stale.some((s) => !this.prices.has(s))) throw upstreamError();
      }
    }
    return new Map(symbols.map((s) => [s, this.prices.get(s)?.price ?? null]));
  }
}
