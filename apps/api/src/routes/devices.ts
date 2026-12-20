import type { FastifyInstance } from 'fastify';
import type { WatchlistService } from '../services/WatchlistService';
import { deviceHeader, route } from './http';

export function deviceRoutes(app: FastifyInstance, watchlist: WatchlistService) {
  route(app, 'registerDevice', (req) => watchlist.register(req.body));
  route(app, 'listDevices', (req) => watchlist.listDevices(deviceHeader(req)));
  route(app, 'linkDevice', (req) => watchlist.link(deviceHeader(req), req.body, req.ip));
  route(app, 'unlinkDevice', (req) => watchlist.unlink(deviceHeader(req), req.params.deviceId!));
}
