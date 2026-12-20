import type { Candle, MarketStatus, StockMetrics, StockPrice } from '@trading/contracts';

/** Alpaca bar timeframes the chart ranges use. */
export type Timeframe = '5Min' | '1Hour' | '1Day' | '1Week';

/** One upstream trade. `timestamp` is epoch ms. */
export type Trade = { symbol: string; price: number; size: number; timestamp: number };

/** Prices, history and the market clock (Alpaca REST). */
export interface MarketDataProvider {
  /** Snapshots; symbols without data are left out. */
  getLatestPrices(symbols: string[]): Promise<StockPrice[]>;
  /** Bars in [from, to] (epoch ms), oldest first; candle `t` in Unix seconds. */
  getBars(symbol: string, timeframe: Timeframe, from: number, to: number): Promise<Candle[]>;
  getClock(): Promise<MarketStatus>;
}

/** Live trades (Alpaca WebSocket). One connection, shared by all clients. */
export interface MarketStream {
  connect(): void;
  close(): void;
  subscribe(symbols: string[]): void;
  unsubscribe(symbols: string[]): void;
  onTrade(cb: (t: Trade) => void): () => void;
  onConnectionChange(cb: (connected: boolean) => void): () => void;
}

/** Key stats (Finnhub). Null when the provider has nothing for the symbol. */
export interface MetricsProvider {
  getMetrics(symbol: string): Promise<StockMetrics | null>;
}
