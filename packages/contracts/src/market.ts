import { z } from 'zod';
import { EpochMs } from './common';

export const MarketPhase = z.enum(['OPEN', 'PRE', 'AFTER', 'CLOSED']);
export type MarketPhase = z.infer<typeof MarketPhase>;

export const MarketStatus = z.object({
  phase: MarketPhase,
  isMarketDay: z.boolean(),
  nextChangeAt: EpochMs.nullable(),
});
export type MarketStatus = z.infer<typeof MarketStatus>;
