import type { Device, Stock, StockMetrics, StockPrice } from '@trading/contracts';

export const appleStock: Stock = {
  symbol: 'AAPL',
  name: 'Apple Inc.',
  exchange: 'NASDAQ',
  tradable: true,
  fractionable: true,
  shortable: true,
  marginable: true,
};

/** Wed, Dec 17 2025, 3:42 PM and 4:00 PM ET. */
export const T_342 = Date.UTC(2025, 11, 17, 20, 42);
export const T_400 = Date.UTC(2025, 11, 17, 21, 0);

export const applePrice: StockPrice = {
  symbol: 'AAPL',
  currency: 'USD',
  price: 328.73,
  previousClose: 326.57,
  change: 2.16,
  changePercent: 0.66,
  volume: 48_200_000,
  updatedAt: T_342,
  lastCloseAt: T_400,
};

export const nvdaMetrics: StockMetrics = {
  marketCapitalization: 3.31e12,
  peTTM: 54.23,
  epsTTM: 2.54,
  pbAnnual: 49.8,
  weekHigh52: 153.13,
  weekLow52: 86.62,
  weekPriceReturnDaily52: 58.43,
  beta: 1.71,
  tenDayAverageTradingVolume: 284.6e6,
  threeMonthAverageTradingVolume: 246.2e6,
  dividendYieldIndicatedAnnual: 0.03,
  netProfitMarginTTM: 55.84,
};

export const emptyMetrics = Object.fromEntries(
  Object.keys(nvdaMetrics).map((k) => [k, null]),
) as StockMetrics;

export const iPad: Device = {
  deviceId: 'B41M-X8TE',
  deviceName: 'iPad',
  platform: 'ios',
  createdAt: Date.UTC(2025, 11, 16, 17, 0),
};
