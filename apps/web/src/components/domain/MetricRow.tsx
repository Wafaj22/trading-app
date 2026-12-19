import { cn } from '@/lib/utils';
import type { DisplayText } from '@/view-models';

type MetricRowProps = {
  label: string;
  /** Formatted value; "—" with an "Not available" label when missing. */
  value: DisplayText;
  /** Optional caption under the value ("Trailing 12 months"). */
  note?: string;
  className?: string;
};

/** One key statistic: label, value, optional note. */
export function MetricRow({ label, value, note, className }: MetricRowProps) {
  return (
    <div data-component="MetricRow" className={cn('min-w-0', className)}>
      <div className="text-caption text-fg-secondary">{label}</div>
      <div
        data-variant={value.ariaLabel ? 'missing' : undefined}
        aria-label={value.ariaLabel}
        className="mt-0.5 text-title font-semibold tabular-nums"
      >
        {value.text}
      </div>
      {note && <div className="mt-0.5 text-caption text-fg-secondary">{note}</div>}
    </div>
  );
}
