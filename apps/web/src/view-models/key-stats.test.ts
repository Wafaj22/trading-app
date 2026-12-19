import { emptyMetrics, nvdaMetrics } from './fixtures.test-utils';
import { toKeyStatsVM } from './key-stats';

describe('toKeyStatsVM', () => {
  it('maps the design values', () => {
    const vm = toKeyStatsVM(nvdaMetrics);
    expect(vm.valuation.stats.map((s) => s.value.text)).toEqual(['3.31T', '54.2', '2.54', '49.8']);
    expect(vm.momentum.stats[0]).toEqual({
      label: '1-year return',
      value: { text: '+58.4%' },
      tone: 'gain',
    });
    expect(vm.momentum.stats[1]?.note).toBe('More volatile than S&P 500');
    expect(vm.activity.stats.map((s) => s.value.text)).toEqual(['284.6M', '246.2M']);
    expect(vm.dividends.stats.map((s) => s.value.text)).toEqual(['0.03%', '55.8%']);
  });
  it('shows — with missing notes', () => {
    const vm = toKeyStatsVM(emptyMetrics);
    expect(vm.valuation.stats[0]?.value).toEqual({ text: '—', ariaLabel: 'Not available' });
    expect(vm.momentum.stats[1]?.note).toBeUndefined();
    expect(vm.dividends.stats.map((s) => s.note)).toEqual(['No dividend paid', 'Not reported']);
  });
});
