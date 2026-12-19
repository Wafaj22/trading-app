import { emptyMetrics, nvdaMetrics } from './fixtures.test-utils';
import { toRangeBarVM } from './range-bar';

describe('toRangeBarVM', () => {
  it('places the price in the 52-week range', () => {
    const vm = toRangeBarVM(nvdaMetrics, 137.77);
    expect(vm.lowText.text).toBe('86.62');
    expect(vm.highText.text).toBe('153.13');
    expect(vm.positionPercent).toBe(76.9);
    expect(toRangeBarVM(nvdaMetrics, 200).positionPercent).toBe(100);
  });
  it('hides the marker when data is missing', () => {
    expect(toRangeBarVM(nvdaMetrics, null).positionPercent).toBeNull();
    const vm = toRangeBarVM(emptyMetrics, 10);
    expect(vm.positionPercent).toBeNull();
    expect(vm.ariaLabel).toBe('52-week range not available');
  });
});
