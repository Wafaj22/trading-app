import cors from '@fastify/cors';
import Fastify, { type FastifyBaseLogger, type FastifyInstance } from 'fastify';
import type { Logger } from './logger';
import { deviceRoutes } from './routes/devices';
import { healthRoutes } from './routes/health';
import { marketRoutes } from './routes/market';
import { stockRoutes } from './routes/stocks';
import { watchlistRoutes } from './routes/watchlist';
import { HttpError } from './services/errors';
import type { LiveFeedService } from './services/LiveFeedService';
import type { MarketService } from './services/MarketService';
import type { WatchlistService } from './services/WatchlistService';

export type AppDeps = {
  market: MarketService;
  watchlist: WatchlistService;
  liveFeed: LiveFeedService;
  log: Logger;
  corsOrigins: string[];
  trustProxy?: boolean;
};

const body = (code: string, message: string) => ({ code, message });

/** HTTP app: routes call services only; every error is `{ code, message }`. */
export async function buildApp(deps: AppDeps): Promise<FastifyInstance> {
  const app = Fastify({
    loggerInstance: deps.log as FastifyBaseLogger,
    bodyLimit: 4 * 1024,
    trustProxy: deps.trustProxy ?? false,
  });
  await app.register(cors, {
    origin: deps.corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'X-Device-Id'],
  });

  app.setErrorHandler((err, req, reply) => {
    if (err instanceof HttpError) return reply.status(err.status).send(body(err.code, err.message));
    const e = err as { statusCode?: number; code?: string; message: string };
    if (e.statusCode && e.statusCode >= 400 && e.statusCode < 500) {
      // Fastify's own body errors (bad JSON, wrong content type, too large).
      return reply.status(400).send(body('INVALID_BODY', 'Invalid request body'));
    }
    req.log.error({ err: e.message }, 'unhandled error');
    return reply.status(500).send(body('INTERNAL_ERROR', 'Something went wrong'));
  });
  app.setNotFoundHandler((_, reply) => reply.status(404).send(body('NOT_FOUND', 'Not found')));

  stockRoutes(app, deps.market);
  marketRoutes(app, deps.market);
  watchlistRoutes(app, deps.watchlist);
  deviceRoutes(app, deps.watchlist);
  healthRoutes(app, deps.liveFeed);
  return app;
}
