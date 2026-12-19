import { MAX_VISIBLE_SYMBOLS } from '@trading/contracts';
import { useEffect, useMemo } from 'react';
import { wsClient } from '@/core/ws-client';
import { useDebouncedValue } from './useDebouncedValue';

const SCROLL_SETTLE_MS = 150;

/**
 * Subscribes the socket to the rows on screen (≤ 30) plus the open detail symbol,
 * once scrolling has stopped. Clears the subscription on unmount.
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
  const settledKey = useDebouncedValue(isScrolling ? null : key, SCROLL_SETTLE_MS);
  const symbols = useMemo(() => (settledKey ? settledKey.split(',') : null), [settledKey]);

  useEffect(() => {
    if (symbols === null) return;
    wsClient.setSubscription({ detail, visible: symbols });
  }, [symbols, detail]);

  useEffect(() => () => wsClient.setSubscription({ detail: null, visible: [] }), []);
}
