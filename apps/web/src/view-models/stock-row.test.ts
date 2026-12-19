import { appleStock, applePrice, T_400 } from './fixtures.test-utils';
import { toStockRowVM } from './stock-row';

// Fixtures are from Dec 2025; "now" is the next day so dates show without a year.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(T_400 + 24 * 60 * 60 * 1000);
});
afterEach(() => {
  vi.useRealTimers();
});

describe('toStockRowVM', () => {
  it('maps an open-market row', () => {
    expect(toStockRowVM(appleStock, applePrice, 'OPEN')).toEqual({
      symbol: 'AAPL',
      name: 'Apple Inc.',
      exchange: 'NASDAQ',
      priceText: { text: '328.73' },
      changeText: { text: '+0.66%' },
      changeAbsText: { text: '+2.16' },
      tone: 'gain',
      metaText: 'Vol 48.2M',
      avatarIndex: 3,
      priceLabel: 'Apple Inc., 328.73 dollars, up 0.66%',
    });
  });
  it('adds the last close when the market is closed', () => {
    const vm = toStockRowVM(appleStock, { ...applePrice, changePercent: -3.43 }, 'CLOSED');
    expect(vm.metaText).toBe('Last close · Wed, Dec 17 · Vol 48.2M');
    expect(vm.tone).toBe('loss');
    expect(
      toStockRowVM(appleStock, { ...applePrice, change: -4.35 }, 'OPEN').changeAbsText,
    ).toEqual({
      text: '−4.35',
    });
    expect(vm.priceLabel).toBe('Apple Inc., 328.73 dollars, down 3.43%');
  });
  it('shows — and flat when the price is missing', () => {
    const vm = toStockRowVM(appleStock, { ...applePrice, price: null, volume: null }, 'OPEN');
    expect(vm.priceText).toEqual({ text: '—', ariaLabel: 'Not available' });
    expect(vm.changeText).toEqual({ text: '—', ariaLabel: 'Not available' });
    expect(vm.changeAbsText).toEqual({ text: '—', ariaLabel: 'Not available' });
    expect(vm.tone).toBe('flat');
    expect(vm.metaText).toBe('Vol —');
    expect(toStockRowVM(appleStock, null, 'OPEN').priceLabel).toBe(
      'Apple Inc., price not available',
    );
  });
});
