import type { FastifyInstance } from 'fastify';
import type { LiveFeedService } from '../services/LiveFeedService';

export function healthRoutes(app: FastifyInstance, liveFeed: LiveFeedService) {
  app.get('/health', async () => ({
    ok: true,
    upstreamConnected: liveFeed.upstreamConnected,
    subscribedSymbols: liveFeed.streamedSymbols.length,
  }));
}
