import type { StockListItem, WatchlistResponse } from '@trading/contracts';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { appleStock, applePrice } from '@/view-models/fixtures.test-utils';
import { useToggleWatchlist, useWatchlistSymbols, watchlistKey } from './useWatchlist';

type Call = { name: string; symbol: string; resolve: (v: WatchlistResponse) => void };
const calls: Call[] = [];

vi.mock('@/core/api-client', () => ({
  apiRequest: (name: string, opts?: { params?: { symbol: string } }) =>
    new Promise<WatchlistResponse>((resolve) => {
      calls.push({ name, symbol: opts?.params?.symbol ?? '', resolve });
    }),
}));

const aapl: StockListItem = { ...appleStock, price: applePrice };
const msft: StockListItem = { ...appleStock, symbol: 'MSFT', name: 'Microsoft', price: null };
const list = (...items: StockListItem[]): WatchlistResponse => ({ items, updatedAt: 1 });

function setup() {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  client.setQueryData(watchlistKey, list(msft));
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => ({ toggle: useToggleWatchlist(), symbols: useWatchlistSymbols() }), {
    wrapper,
  });
}

beforeEach(() => {
  calls.length = 0;
});

describe('useToggleWatchlist', () => {
  it('applies two quick taps on different stars at once and ends in the right state', async () => {
    const { result } = setup();

    // Tap AAPL (add) and MSFT (remove) back to back, before any reply.
    act(() => result.current.toggle.mutate({ item: aapl, add: true }));
    act(() => result.current.toggle.mutate({ item: msft, add: false }));

    // Both stars show their new state immediately.
    await waitFor(() => {
      expect(result.current.symbols.has('AAPL')).toBe(true);
      expect(result.current.symbols.has('MSFT')).toBe(false);
    });
    expect(result.current.toggle.isPending).toBe(true);

    // Requests reach the server one at a time, in tap order.
    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0]).toMatchObject({ name: 'addWatchlistItem', symbol: 'AAPL' });

    // The first reply must not overwrite the second, still-pending tap.
    await act(async () => calls[0]!.resolve(list(msft, aapl)));
    expect(result.current.symbols.has('MSFT')).toBe(false);

    await waitFor(() => expect(calls).toHaveLength(2));
    expect(calls[1]).toMatchObject({ name: 'removeWatchlistItem', symbol: 'MSFT' });
    await act(async () => calls[1]!.resolve(list(aapl)));

    await waitFor(() => expect(result.current.toggle.isPending).toBe(false));
    expect([...result.current.symbols]).toEqual(['AAPL']);
  });
});
