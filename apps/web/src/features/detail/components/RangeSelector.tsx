import type { TimeRange } from '@trading/contracts';
import { SegmentedControl } from '@/components/shared/SegmentedControl';

const RANGES = ['1D', '1W', '1M', '3M', '1Y', '5Y'] as const satisfies readonly TimeRange[];
const OPTIONS = RANGES.map((r) => ({ value: r, label: r }));

type RangeSelectorProps = {
  value: TimeRange;
  onValueChange: (value: TimeRange) => void;
  className?: string;
};

/** Chart timeframe, equal-width segments. */
export function RangeSelector({ value, onValueChange, className }: RangeSelectorProps) {
  return (
    <div data-component="RangeSelector" className={className}>
      <SegmentedControl
        options={OPTIONS}
        value={value}
        onValueChange={onValueChange}
        layout="equal"
        aria-label="Chart timeframe"
      />
    </div>
  );
}
