import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { cn } from '@/lib/utils';

export type VisibleRange = {
  /** First row on screen. */
  start: number;
  /** Last row on screen (inclusive). */
  end: number;
  isScrolling: boolean;
};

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
  /**
   * Scroll inside this ancestor instead of an own scroll container,
   * so content above the list (headers, filters) scrolls with it.
   */
  scrollElementRef?: RefObject<HTMLElement | null>;
  /** Rows on screen (without overscan) and whether the user is scrolling. */
  onRangeChange?: (range: VisibleRange) => void;
  'aria-label'?: string;
  className?: string;
};

/** Windowed list. Knows nothing about what it lists. */
export function VirtualList<T>({
  items,
  getKey,
  renderItem,
  estimateSize,
  footer,
  onEndReached,
  endThreshold = 5,
  overscan = 6,
  scrollElementRef,
  onRangeChange,
  className,
  ...props
}: VirtualListProps<T>) {
  const ownScrollRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const lastEndCount = useRef(-1);
  const [scrollMargin, setScrollMargin] = useState(0);

  // The outer scroll element's ref is attached after this list's layout effects when both
  // mount in the same commit, so pick it up once refs are set (passive effect).
  const [outerEl, setOuterEl] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setOuterEl(scrollElementRef?.current ?? null);
  }, [scrollElementRef]);

  // Distance from the top of the outer scroll element to the list.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!outerEl || !list) return;
    const margin =
      list.getBoundingClientRect().top - outerEl.getBoundingClientRect().top + outerEl.scrollTop;
    if (Math.abs(margin - scrollMargin) >= 1) setScrollMargin(margin);
  }, [outerEl, scrollMargin, items.length]);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => (scrollElementRef ? outerEl : ownScrollRef.current),
    estimateSize: () => estimateSize,
    getItemKey: (i) => getKey(items[i]!, i),
    overscan,
    scrollMargin: scrollElementRef ? scrollMargin : 0,
  });
  const rows = virtualizer.getVirtualItems();
  const margin = scrollElementRef ? scrollMargin : 0;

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

  const start = virtualizer.range?.startIndex ?? -1;
  const end = virtualizer.range?.endIndex ?? -1;
  const isScrolling = virtualizer.isScrolling;
  const onRangeChangeRef = useRef(onRangeChange);
  onRangeChangeRef.current = onRangeChange;
  useEffect(() => {
    if (start < 0 || end < 0) return;
    onRangeChangeRef.current?.({ start, end, isScrolling });
  }, [start, end, isScrolling]);

  const list = (
    <div
      ref={listRef}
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
          style={{ transform: `translateY(${row.start - margin}px)` }}
        >
          {renderItem(items[row.index]!, row.index)}
        </div>
      ))}
    </div>
  );

  if (scrollElementRef) {
    return (
      <div data-component="VirtualList" className={className}>
        {list}
        {footer}
      </div>
    );
  }

  return (
    <div
      ref={ownScrollRef}
      data-component="VirtualList"
      className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain', className)}
    >
      {list}
      {footer}
    </div>
  );
}
