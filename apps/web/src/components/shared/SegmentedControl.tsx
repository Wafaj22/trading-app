import { useId, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

type SegmentedOption<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  options: readonly SegmentedOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  'aria-label': string;
  /** equal: same-width segments; fit: each segment sized to its label. */
  layout?: 'equal' | 'fit';
  className?: string;
};

type Thumb = { left: number; width: number };

/** Radio group with a sliding thumb. Base of RangeSelector and ExchangeFilter. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onValueChange,
  layout = 'equal',
  className,
  ...props
}: SegmentedControlProps<T>) {
  const name = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<Thumb | null>(null);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  // Measure the selected segment so the thumb fits it in both layouts.
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const el = track.children[index + 1] as HTMLElement | undefined;
      if (el) setThumb({ left: el.offsetLeft, width: el.offsetWidth });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [index, options.length]);

  return (
    <div
      role="radiogroup"
      aria-label={props['aria-label']}
      className={cn('w-full rounded-full bg-track p-1 shadow-ring-subtle', className)}
    >
      <div ref={trackRef} className="relative flex">
        <span
          aria-hidden="true"
          className={cn(
            'absolute inset-y-0 left-0 rounded-full border border-glass-3 bg-glass-1 shadow-thumb transition-[transform,width] duration-base ease-spring',
            !thumb && 'opacity-0',
          )}
          style={
            thumb ? { width: thumb.width, transform: `translateX(${thumb.left}px)` } : undefined
          }
        />
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              'relative z-1 flex min-h-9 cursor-pointer items-center justify-center rounded-full text-body font-semibold whitespace-nowrap transition-colors duration-fast ease-standard has-focus-visible:ring-2 has-focus-visible:ring-ring',
              layout === 'equal' ? 'flex-1 basis-0' : 'flex-auto px-3',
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
