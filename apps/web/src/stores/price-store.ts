import type { StockPrice } from '@trading/contracts';
import { create } from 'zustand';

export type SocketState = 'idle' | 'connecting' | 'open' | 'closed';

type PriceStore = {
  prices: Record<string, StockPrice>;
  socket: SocketState;
  /** Last `upstream` message from the server; false until one says otherwise. */
  upstreamConnected: boolean;
  online: boolean;
  /** Keeps `price` only if it is newer than the stored one. Returns whether it was kept. */
  upsertPrice(price: StockPrice): boolean;
  setSocket(state: SocketState): void;
  setUpstream(connected: boolean): void;
  setOnline(online: boolean): void;
};

export function isNewer(incoming: StockPrice, existing: StockPrice | undefined): boolean {
  if (!existing || existing.updatedAt === null) return true;
  return incoming.updatedAt !== null && incoming.updatedAt > existing.updatedAt;
}

export const usePriceStore = create<PriceStore>()((set, get) => ({
  prices: {},
  socket: 'idle',
  upstreamConnected: false,
  online: typeof navigator === 'undefined' ? true : navigator.onLine,
  upsertPrice(price) {
    if (!isNewer(price, get().prices[price.symbol])) return false;
    set((s) => ({ prices: { ...s.prices, [price.symbol]: price } }));
    return true;
  },
  setSocket: (socket) => set({ socket }),
  setUpstream: (upstreamConnected) => set({ upstreamConnected }),
  setOnline: (online) => set({ online }),
}));

/** Latest live price for one symbol; re-renders only when that symbol changes. */
export function usePrice(symbol: string): StockPrice | undefined {
  return usePriceStore((s) => s.prices[symbol]);
}
