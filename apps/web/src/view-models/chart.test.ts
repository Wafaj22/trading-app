import { toChartVM } from './chart';

// 9:30 AM ET on Dec 17 2025, in Unix seconds, then every 30 minutes.
const start = Date.UTC(2025, 11, 17, 14, 30) / 1000;
const candles = Array.from({ length: 14 }, (_, i) => ({
  t: start + i * 1800,
  o: 1,
  h: 1,
  l: 1,
  c: 100 + i,
}));

describe('toChartVM', () => {
  it('maps closes, tone and axis labels', () => {
    const vm = toChartVM('NVDA', [...candles].reverse(), '1D');
    expect(vm.points[0]).toEqual({ time: start, value: 100 });
    expect(vm.tone).toBe('gain');
    expect(vm.axisLabels[0]).toBe('9:30');
    expect(vm.axisLabels).toHaveLength(6);
    expect(vm.ariaLabel).toBe('NVDA 1 day price chart, rising');
  });
  it('handles no data', () => {
    const vm = toChartVM('NVDA', [], '1Y');
    expect(vm.isEmpty).toBe(true);
    expect(vm.axisLabels).toEqual([]);
    expect(vm.ariaLabel).toBe('NVDA 1 year price chart, no data');
  });
});
