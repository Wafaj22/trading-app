import { useRef, type ReactNode } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { cn } from '@/lib/utils';

type VirtualListProps<T> = {
  items: readonly T[];
  /** Stable key per item. */
  getKey: (item: T, index: number) => string;
  renderItem: (item: T, index: number) => ReactNode;
  /** Estimated row height in px, used before rows are measured. */
  estimateSize: number;
  /** Rendered after the last row (e.g. a list footer). */
  footer?: ReactNode;
  /** Called when the last rows come into view. */
  onEndReached?: () => void;
  /** How many rows before the end to call onEndReached. */
  endThreshold?: number;
  overscan?: number;
  'aria-label'?: string;
  className?: string;
};

/** Windowed list in its own scroll container. Knows nothing about what it lists. */
export function VirtualList<T>({
  items,
  getKey,
  renderItem,
  estimateSize,
  footer,
  onEndReached,
  endThreshold = 5,
  overscan = 6,
  className,
  ...props
}: VirtualListProps<T>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastEndCount = useRef(-1);
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => estimateSize,
    getItemKey: (i) => getKey(items[i]!, i),
    overscan,
  });
  const rows = virtualizer.getVirtualItems();

  const last = rows.at(-1);
  if (
    onEndReached &&
    last &&
    last.index >= items.length - endThreshold &&
    lastEndCount.current !== items.length
  ) {
    lastEndCount.current = items.length;
    queueMicrotask(onEndReached);
  }

  return (
    <div
      ref={scrollRef}
      data-component="VirtualList"
      className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain', className)}
    >
      <div
        role="list"
        aria-label={props['aria-label']}
        className="relative w-full"
        style={{ height: virtualizer.getTotalSize() }}
      >
        {rows.map((row) => (
          <div
            key={row.key}
            role="listitem"
            data-index={row.index}
            ref={virtualizer.measureElement}
            className="absolute top-0 left-0 w-full"
            style={{ transform: `translateY(${row.start}px)` }}
          >
            {renderItem(items[row.index]!, row.index)}
          </div>
        ))}
      </div>
      {footer}
    </div>
  );
}
