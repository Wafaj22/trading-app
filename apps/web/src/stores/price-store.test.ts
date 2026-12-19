import type { StockPrice } from '@trading/contracts';
import { usePriceStore } from './price-store';

const price = (updatedAt: number | null, value = 100): StockPrice => ({
  symbol: 'AAPL',
  currency: 'USD',
  price: value,
  previousClose: 99,
  change: 1,
  changePercent: 1,
  volume: 1000,
  updatedAt,
  lastCloseAt: null,
});

beforeEach(() => usePriceStore.setState({ prices: {} }));

describe('upsertPrice', () => {
  it('keeps the first price', () => {
    expect(usePriceStore.getState().upsertPrice(price(1000))).toBe(true);
    expect(usePriceStore.getState().prices.AAPL?.price).toBe(100);
  });
  it('rejects an older price', () => {
    usePriceStore.getState().upsertPrice(price(2000, 200));
    expect(usePriceStore.getState().upsertPrice(price(1000, 100))).toBe(false);
    expect(usePriceStore.getState().prices.AAPL?.price).toBe(200);
  });
  it('rejects a price with the same timestamp', () => {
    usePriceStore.getState().upsertPrice(price(2000, 200));
    expect(usePriceStore.getState().upsertPrice(price(2000, 300))).toBe(false);
  });
  it('rejects a price without a timestamp over a timed one', () => {
    usePriceStore.getState().upsertPrice(price(2000, 200));
    expect(usePriceStore.getState().upsertPrice(price(null, 300))).toBe(false);
  });
  it('accepts a newer price', () => {
    usePriceStore.getState().upsertPrice(price(1000, 100));
    expect(usePriceStore.getState().upsertPrice(price(2000, 200))).toBe(true);
    expect(usePriceStore.getState().prices.AAPL?.price).toBe(200);
  });
});
