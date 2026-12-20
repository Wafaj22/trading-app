import { useEffect, useState } from 'react';
import { usePriceStore } from '@/stores/price-store';
import { toConnectionState, toLastUpdatedText, type ConnectionState } from '@/mappers';

export function useConnectionState(): ConnectionState {
  return usePriceStore((s) =>
    toConnectionState({
      online: s.online,
      socket: s.socket,
      upstreamConnected: s.upstreamConnected,
    }),
  );
}

/** Time of the newest price in the store, formatted for the offline banner. */
export function useLastUpdatedText(): string | undefined {
  const newest = usePriceStore((s) => {
    let max: number | null = null;
    for (const p of Object.values(s.prices)) {
      if (p.updatedAt !== null && (max === null || p.updatedAt > max)) max = p.updatedAt;
    }
    return max;
  });
  return toLastUpdatedText(newest);
}

/** A reconnect this short (app start, coming back from the background) shows no banner. */
const BANNER_DELAY_MS = 4_000;

/**
 * The state for the connection banner, or null when none shows: offline at once,
 * connecting only after it has lasted a few seconds.
 */
export function useConnectionBannerState(
  connection: ConnectionState,
): Exclude<ConnectionState, 'live'> | null {
  const [connectingLong, setConnectingLong] = useState(false);
  useEffect(() => {
    if (connection !== 'connecting') {
      setConnectingLong(false);
      return;
    }
    const timer = setTimeout(() => setConnectingLong(true), BANNER_DELAY_MS);
    return () => clearTimeout(timer);
  }, [connection]);
  if (connection === 'offline') return 'offline';
  return connection === 'connecting' && connectingLong ? 'connecting' : null;
}
