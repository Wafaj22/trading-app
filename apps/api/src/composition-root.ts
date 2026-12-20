import { AlpacaMarketData } from './adapters/alpaca/AlpacaMarketData';
import { AlpacaStream } from './adapters/alpaca/AlpacaStream';
import { FinnhubMetrics } from './adapters/finnhub/FinnhubMetrics';
import { buildApp } from './app';
import type { Config } from './config';
import type { Knex } from './db/knex';
import type { Logger } from './logger';
import type { MarketDataProvider, MarketStream, MetricsProvider } from './ports';
import { createStocksRepository } from './repositories/stocks';
import { createWatchlistRepository } from './repositories/watchlist';
import { LiveFeedService } from './services/LiveFeedService';
import { MarketService } from './services/MarketService';
import { WatchlistService } from './services/WatchlistService';
import { MarketWsGateway } from './websocket/MarketWsGateway';

export type Providers = {
  marketData: MarketDataProvider;
  stream: MarketStream;
  metrics: MetricsProvider;
};

export function realProviders(config: Config, log: Logger): Providers {
  return {
    marketData: new AlpacaMarketData(config.alpaca),
    stream: new AlpacaStream(config.alpaca, log.child({ module: 'alpaca-stream' })),
    metrics: new FinnhubMetrics(config.finnhub),
  };
}

/** Wires repositories, services, routes and the gateway. Tests pass fake providers. */
export async function compose(opts: {
  knex: Knex;
  providers: Providers;
  log: Logger;
  corsOrigins: string[];
  trustProxy?: boolean;
  now?: () => number;
}) {
  const { knex, providers, log, now } = opts;
  const stocks = createStocksRepository(knex);
  const watchlists = createWatchlistRepository(knex);
  // The live feed asks the market service whether the session is open; resolved lazily.
  let market: MarketService | null = null;
  const liveFeed = new LiveFeedService({
    provider: providers.marketData,
    stream: providers.stream,
    isMarketOpen: () => market?.isMarketOpen() ?? false,
    log: log.child({ module: 'live-feed' }),
    now,
  });
  market = new MarketService({
    stocks,
    provider: providers.marketData,
    metrics: providers.metrics,
    liveFeed,
    log: log.child({ module: 'market' }),
    now,
  });
  const watchlist = new WatchlistService({
    watchlists,
    stocks,
    liveFeed,
    log: log.child({ module: 'watchlist' }),
    now,
  });
  const app = await buildApp({
    market,
    watchlist,
    liveFeed,
    log,
    corsOrigins: opts.corsOrigins,
    trustProxy: opts.trustProxy,
  });
  const gateway = new MarketWsGateway({
    liveFeed,
    market,
    log: log.child({ module: 'ws' }),
    allowedOrigins: opts.corsOrigins,
  });
  return { app, gateway, liveFeed, market, watchlist };
}
