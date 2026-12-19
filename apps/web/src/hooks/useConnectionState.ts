import { usePriceStore } from '@/stores/price-store';
import { toConnectionState, type ConnectionState } from '@/view-models/connection';

export function useConnectionState(): ConnectionState {
  return usePriceStore((s) =>
    toConnectionState({
      online: s.online,
      socket: s.socket,
      upstreamConnected: s.upstreamConnected,
    }),
  );
}
