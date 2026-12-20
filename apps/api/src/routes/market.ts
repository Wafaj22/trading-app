import type { FastifyInstance } from 'fastify';
import type { MarketService } from '../services/MarketService';
import { route } from './http';

export function marketRoutes(app: FastifyInstance, market: MarketService) {
  route(app, 'getMarketStatus', () => market.getMarketStatus());
}
