import type { Stock, StockPrice } from '@trading/contracts';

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
