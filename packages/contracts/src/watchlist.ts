import { z } from 'zod';
import { EpochMs } from './common';
import { StockListItem } from './stocks';

export const WatchlistResponse = z.object({
  items: z.array(StockListItem),
  updatedAt: EpochMs,
});
export type WatchlistResponse = z.infer<typeof WatchlistResponse>;
