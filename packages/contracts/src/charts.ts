import { z } from 'zod';

export const TimeRange = z.enum(['1D', '1W', '1M', '3M', '1Y', '5Y']);
export type TimeRange = z.infer<typeof TimeRange>;

/** `t` is Unix seconds. */
export const Candle = z.object({
  t: z.number().int(),
  o: z.number(),
  h: z.number(),
  l: z.number(),
  c: z.number(),
});
export type Candle = z.infer<typeof Candle>;

export const HistoryResponse = z.object({
  candles: z.array(Candle),
  timeframe: z.string(),
  timezone: z.string(),
});
export type HistoryResponse = z.infer<typeof HistoryResponse>;
