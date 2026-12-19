import { MAX_VISIBLE_SYMBOLS } from '@trading/contracts';
import { useEffect, useMemo, useRef } from 'react';
import { wsClient } from '@/core/ws-client';
import { useDebouncedValue } from './useDebouncedValue';

const SCROLL_SETTLE_MS = 150;

/**
 * Subscribes the socket to the rows on screen (≤ 30) plus the open detail symbol.
 * Visible rows are sent once scrolling has stopped; `detail` is sent at once.
 * Clears the subscription on unmount.
 */
export function useVisibleSubscriptions({
  visible,
  detail = null,
  isScrolling = false,
}: {
  visible: readonly string[];
  detail?: string | null;
  isScrolling?: boolean;
}): void {
  const key = visible.slice(0, MAX_VISIBLE_SYMBOLS).join(',');
  // `null` while scrolling; '' is a settled empty list.
  const settledKey = useDebouncedValue(isScrolling ? null : key, SCROLL_SETTLE_MS);
  const settled = useMemo(
    () => (settledKey === null ? null : settledKey ? settledKey.split(',') : []),
    [settledKey],
  );
  const lastVisible = useRef<string[]>([]);

  useEffect(() => {
    if (settled !== null) lastVisible.current = settled;
    wsClient.setSubscription({ detail, visible: lastVisible.current });
  }, [settled, detail]);

  useEffect(() => () => wsClient.setSubscription({ detail: null, visible: [] }), []);
}
