import { describe, expect, it } from 'vitest';
import * as c from './index';

const price = {
  symbol: 'AAPL',
  currency: 'USD',
  price: 328.73,
  previousClose: 326.57,
  change: 2.16,
  changePercent: 0.66,
  volume: 48_200_000,
  updatedAt: 1_766_000_000_000,
  lastCloseAt: null,
};
const stock = {
  symbol: 'AAPL',
  name: 'Apple Inc.',
  exchange: 'NASDAQ',
  tradable: true,
  fractionable: true,
  shortable: true,
  marginable: true,
};
const device = { deviceId: 'AB12-CD34', deviceName: 'iPhone', platform: 'ios', createdAt: 1 };

describe('contracts', () => {
  it('StockPage', () => {
    expect(
      c.StockPage.parse({ items: [{ ...stock, price }], nextCursor: null, hasMore: false }).items,
    ).toHaveLength(1);
    expect(c.StockPrice.safeParse({ ...price, currency: null }).success).toBe(false);
  });
  it('MarketStatus', () => {
    expect(c.MarketStatus.parse({ phase: 'PRE', isMarketDay: true, nextChangeAt: 1 }).phase).toBe(
      'PRE',
    );
    expect(c.MarketPhase.safeParse('LUNCH').success).toBe(false);
  });
  it('StockDetails and StockMetrics', () => {
    expect(c.StockDetails.parse({ stock, price: null }).price).toBeNull();
    const metrics = Object.fromEntries(Object.keys(c.StockMetrics.shape).map((k) => [k, null]));
    expect(c.StockMetrics.parse(metrics).beta).toBeNull();
  });
  it('HistoryResponse', () => {
    const h = c.HistoryResponse.parse({
      candles: [{ t: 1_766_000_000, o: 1, h: 2, l: 0.5, c: 1.5 }],
      timeframe: '5m',
      timezone: 'America/New_York',
    });
    expect(h.candles[0]?.c).toBe(1.5);
    expect(c.TimeRange.safeParse('2Y').success).toBe(false);
  });
  it('WatchlistResponse', () => {
    expect(c.WatchlistResponse.parse({ items: [], updatedAt: 1 }).items).toEqual([]);
  });
  it('Devices', () => {
    expect(c.DeviceId.safeParse('ab12-cd34').success).toBe(false);
    expect(
      c.DevicesResponse.parse({ thisDevice: device, linked: [device], watchlistCount: 3 }).linked,
    ).toHaveLength(1);
  });
  it('WebSocket messages', () => {
    expect(c.ServerMessage.parse({ type: 'price', price }).type).toBe('price');
    expect(c.ServerMessage.parse({ type: 'upstream', connected: false }).type).toBe('upstream');
    const visible = Array.from({ length: 31 }, (_, i) => `S${i}`);
    expect(
      c.ClientMessage.safeParse({ type: 'subscribe.visible', detail: null, visible }).success,
    ).toBe(false);
  });
});
