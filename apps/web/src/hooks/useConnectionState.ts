import { usePriceStore } from '@/stores/price-store';
import {
  toConnectionState,
  toLastUpdatedText,
  type ConnectionState,
} from '@/view-models/connection';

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
