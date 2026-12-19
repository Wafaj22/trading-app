import { z } from 'zod';
import { Stock, StockPrice } from './stocks';

export const StockDetails = z.object({ stock: Stock, price: StockPrice.nullable() });
export type StockDetails = z.infer<typeof StockDetails>;

const n = z.number().nullable();
export const StockMetrics = z.object({
  marketCapitalization: n,
  peTTM: n,
  epsTTM: n,
  pbAnnual: n,
  weekHigh52: n,
  weekLow52: n,
  weekPriceReturnDaily52: n,
  beta: n,
  tenDayAverageTradingVolume: n,
  threeMonthAverageTradingVolume: n,
  dividendYieldIndicatedAnnual: n,
  netProfitMarginTTM: n,
});
export type StockMetrics = z.infer<typeof StockMetrics>;
