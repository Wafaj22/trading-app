import type { FastifyInstance } from 'fastify';
import type { WatchlistService } from '../services/WatchlistService';
import { deviceHeader, route } from './http';

export function watchlistRoutes(app: FastifyInstance, watchlist: WatchlistService) {
  route(app, 'getWatchlist', (req) => watchlist.getWatchlist(deviceHeader(req)));
  route(app, 'addWatchlistItem', (req) => watchlist.addItem(deviceHeader(req), req.params.symbol!));
  route(app, 'removeWatchlistItem', (req) =>
    watchlist.removeItem(deviceHeader(req), req.params.symbol!),
  );
}
