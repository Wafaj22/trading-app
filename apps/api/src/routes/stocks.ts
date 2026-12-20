import { isValidSearchQuery, StockQuery, TimeRange } from '@trading/contracts';
import type { FastifyInstance } from 'fastify';
import { STOCK_FLAGS } from '../repositories/stocks';
import { HttpError } from '../services/errors';
import type { MarketService } from '../services/MarketService';
import { route } from './http';

export const MAX_PAGE_SIZE = 50;

const invalidQuery = () => new HttpError(400, 'INVALID_QUERY', 'Invalid query');

/** Query strings → `StockQuery` input ("true"/"false" → boolean, limit → number). */
export function parseStockQuery(raw: Record<string, unknown>) {
  const bool = (v: unknown) => (v === 'true' ? true : v === 'false' ? false : v);
  const parsed = StockQuery.safeParse({
    q: raw.q,
    exchange: raw.exchange,
    cursor: raw.cursor,
    limit: typeof raw.limit === 'string' && raw.limit !== '' ? Number(raw.limit) : raw.limit,
    ...Object.fromEntries(STOCK_FLAGS.map((f) => [f, bool(raw[f])])),
  });
  if (!parsed.success) throw invalidQuery();
  const { q = '', exchange, cursor, limit, ...flags } = parsed.data;
  const text = q.trim();
  if (!isValidSearchQuery(text)) throw invalidQuery();
  return {
    q: text,
    exchange: exchange || undefined,
    cursor: cursor || undefined,
    // Capped without an error, as the mock.
    limit: Math.min(MAX_PAGE_SIZE, limit ?? MAX_PAGE_SIZE),
    flags,
  };
}

export function stockRoutes(app: FastifyInstance, market: MarketService) {
  route(app, 'listStocks', (req) => market.listStocks(parseStockQuery(req.query)));
  route(app, 'getStock', (req) => market.getStock(req.params.symbol!));
  route(app, 'getStockMetrics', (req) => market.getMetrics(req.params.symbol!));
  route(app, 'getStockHistory', (req) => {
    const range = TimeRange.safeParse(req.query.range);
    if (!range.success) throw new HttpError(400, 'INVALID_RANGE', 'Invalid range');
    return market.getHistory(req.params.symbol!, range.data);
  });
}
