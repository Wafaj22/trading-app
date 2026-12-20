import { cn } from '@/lib/utils';
import type { RangeBarVM } from '../mappers/range-bar';

type RangeBarProps = { range: RangeBarVM; className?: string };

/** 52-week low/high track with the current price marker. */
export function RangeBar({ range, className }: RangeBarProps) {
  const pos = range.positionPercent;
  return (
    <div
      data-component="RangeBar"
      role="img"
      aria-label={range.ariaLabel}
      className={cn('mb-3.5', className)}
    >
      <div aria-hidden="true" className="flex justify-between text-caption text-fg-secondary">
        <span>{range.lowLabel}</span>
        <span>{range.highLabel}</span>
      </div>
      <div aria-hidden="true" className="relative mt-2 mb-1.5 h-1.5 rounded-xs bg-border">
        {pos !== null && (
          <>
            <i
              className="absolute inset-y-0 left-0 rounded-xs bg-brand opacity-35"
              style={{ width: `${pos}%` }}
            />
            <i
              className="absolute -top-1 -ml-0.5 h-3.5 w-1 rounded-xs bg-fg-primary"
              style={{ left: `${pos}%` }}
            />
          </>
        )}
      </div>
      <div aria-hidden="true" className="flex justify-between text-body font-semibold tabular-nums">
        <span>{range.lowText.text}</span>
        <span>{range.highText.text}</span>
      </div>
    </div>
  );
}
