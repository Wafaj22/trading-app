import { z } from 'zod';
import { EpochMs, TickerSymbol } from './common';

export const Stock = z.object({
  symbol: TickerSymbol,
  name: z.string(),
  exchange: z.string(),
  tradable: z.boolean(),
  fractionable: z.boolean(),
  shortable: z.boolean(),
  marginable: z.boolean(),
});
export type Stock = z.infer<typeof Stock>;

export const StockPrice = z.object({
  symbol: TickerSymbol,
  currency: z.string(),
  price: z.number().nullable(),
  previousClose: z.number().nullable(),
  change: z.number().nullable(),
  changePercent: z.number().nullable(),
  volume: z.number().nullable(),
  updatedAt: EpochMs.nullable(),
  lastCloseAt: EpochMs.nullable(),
});
export type StockPrice = z.infer<typeof StockPrice>;

export const StockListItem = Stock.extend({ price: StockPrice.nullable() });
export type StockListItem = z.infer<typeof StockListItem>;

export const StockPage = z.object({
  items: z.array(StockListItem),
  nextCursor: z.string().nullable(),
  hasMore: z.boolean(),
});
export type StockPage = z.infer<typeof StockPage>;

export const StockQuery = z.object({
  q: z.string().optional(),
  exchange: z.string().optional(),
  tradable: z.boolean().optional(),
  fractionable: z.boolean().optional(),
  shortable: z.boolean().optional(),
  marginable: z.boolean().optional(),
  cursor: z.string().optional(),
  limit: z.number().int().positive().optional(),
});
export type StockQuery = z.infer<typeof StockQuery>;
