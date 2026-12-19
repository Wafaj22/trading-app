import { useId } from 'react';
import { cn } from '@/lib/utils';

type SegmentedOption<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  options: readonly SegmentedOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  'aria-label': string;
  className?: string;
};

/** Radio group with a sliding thumb. Base of RangeSelector and ExchangeFilter. Equal-width segments. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onValueChange,
  className,
  ...props
}: SegmentedControlProps<T>) {
  const name = useId();
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  return (
    <div
      role="radiogroup"
      aria-label={props['aria-label']}
      className={cn('w-full rounded-full bg-track p-1 shadow-ring-subtle', className)}
    >
      <div className="relative flex">
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 rounded-full border border-glass-3 bg-glass-1 shadow-thumb transition-transform duration-base ease-spring"
          style={{ width: `${100 / options.length}%`, transform: `translateX(${index * 100}%)` }}
        />
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              'relative z-1 flex min-h-9 flex-1 cursor-pointer items-center justify-center rounded-full text-body font-semibold transition-colors duration-fast ease-standard has-focus-visible:ring-2 has-focus-visible:ring-ring',
              o.value === value ? 'text-fg-primary' : 'text-fg-secondary',
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={o.value === value}
              onChange={() => onValueChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </div>
  );
}
