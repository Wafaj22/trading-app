import { applePrice, appleStock } from './fixtures.test-utils';
import {
  toSearchEmptyVM,
  toSearchFiltersVM,
  toSearchResultsTitle,
  toSearchResultVM,
} from './search';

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

describe('toSearchResultsTitle', () => {
  it('counts, pluralises and marks more pages', () => {
    expect(toSearchResultsTitle(1, false)).toBe('1 result');
    expect(toSearchResultsTitle(3, false)).toBe('3 results');
    expect(toSearchResultsTitle(50, true)).toBe('50+ results');
  });
});

describe('toSearchEmptyVM', () => {
  const none = { exchange: 'All', flags: [] };
  it('invalid query', () => {
    expect(toSearchEmptyVM(' $#@! ', none, true).title).toBe('“$#@!” isn’t a valid symbol');
  });
  it('no match with filters (SearchNoMatch)', () => {
    expect(
      toSearchEmptyVM('KO', { exchange: 'NASDAQ', flags: ['shortable'] }, false).description,
    ).toBe('Nothing for “KO” with NASDAQ + Shortable. Remove a filter to see more.');
  });
  it('no match without filters', () => {
    expect(toSearchEmptyVM('zzz', none, false).title).toBe('No results for “zzz”');
  });
});
