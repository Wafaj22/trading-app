import { applePrice, appleStock } from './fixtures.test-utils';
import { toSearchFiltersVM, toSearchResultVM } from './search';

describe('toSearchResultVM', () => {
  it('maps a result with plain-text flags', () => {
    const vm = toSearchResultVM({ ...appleStock, price: applePrice });
    expect(vm.priceText.text).toBe('328.73');
    expect(vm.flagsText).toBe('Fractionable · Shortable · Marginable');
    expect(vm.addLabel).toBe('Add AAPL to watchlist');
  });
  it('falls back to tradable status', () => {
    const none = { fractionable: false, shortable: false, marginable: false };
    expect(toSearchResultVM({ ...appleStock, ...none, price: null }).flagsText).toBe('Tradable');
    const vm = toSearchResultVM({ ...appleStock, ...none, tradable: false, price: null });
    expect(vm.flagsText).toBe('Not tradable');
    expect(vm.priceText.text).toBe('—');
  });
});

describe('toSearchFiltersVM', () => {
  it('marks pressed chips and counts active filters', () => {
    const vm = toSearchFiltersVM({ exchange: 'NYSE', flags: ['shortable'] });
    expect(vm.exchanges.find((e) => e.pressed)?.value).toBe('NYSE');
    expect(vm.flags.filter((f) => f.pressed).map((f) => f.label)).toEqual(['Shortable']);
    expect(vm.activeCount).toBe(2);
    expect(toSearchFiltersVM({ exchange: 'All', flags: [] }).activeCount).toBe(0);
  });
});
