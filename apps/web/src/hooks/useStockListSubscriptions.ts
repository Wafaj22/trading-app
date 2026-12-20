import { MAX_VISIBLE_SYMBOLS } from '@trading/contracts';
import { useCallback, useMemo, useState } from 'react';
import type { VisibleRange } from '@/components/shared/VirtualList';
import { useVisibleSubscriptions } from '@/hooks/useVisibleSubscriptions';

/** Rows above and below the screen that are also subscribed. */
const OVERSCAN = 2;

/** Subscribes to the rows on screen (+ small overscan, ≤ 30) once scrolling stops. */
export function useStockListSubscriptions(symbols: readonly string[]) {
  const [range, setRange] = useState<VisibleRange | null>(null);
  const visible = useMemo(() => {
    if (!range) return symbols.slice(0, MAX_VISIBLE_SYMBOLS);
    const start = Math.max(0, range.start - OVERSCAN);
    return symbols.slice(start, Math.min(range.end + 1 + OVERSCAN, start + MAX_VISIBLE_SYMBOLS));
  }, [symbols, range]);
  useVisibleSubscriptions({ visible, isScrolling: range?.isScrolling ?? false });
  return useCallback((r: VisibleRange) => setRange(r), []);
}
