import type { StockListItem, WatchlistResponse } from '@trading/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { apiRequest } from '@/core/api-client';

export const watchlistKey = ['watchlist'] as const;

/** This device's watchlist. */
export function useWatchlist() {
  return useQuery({ queryKey: watchlistKey, queryFn: () => apiRequest('getWatchlist') });
}

/** Symbols on the watchlist, for star state. */
export function useWatchlistSymbols(): ReadonlySet<string> {
  const { data } = useWatchlist();
  return useMemo(() => new Set(data?.items.map((i) => i.symbol)), [data]);
}

type ToggleVars = { item: StockListItem; add: boolean };

/** Watchlist after adding or removing `item`; adds append, like the server. */
function applyToggle(list: WatchlistResponse, { item, add }: ToggleVars): WatchlistResponse {
  const rest = list.items.filter((i) => i.symbol !== item.symbol);
  return { ...list, items: add ? [...rest, item] : rest };
}

/** Adds or removes a stock; the cache changes at once and rolls back on error. */
export function useToggleWatchlist({ onError }: { onError?: () => void } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ item, add }: ToggleVars) =>
      apiRequest(add ? 'addWatchlistItem' : 'removeWatchlistItem', {
        params: { symbol: item.symbol },
      }),
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey: watchlistKey });
      const previous = queryClient.getQueryData<WatchlistResponse>(watchlistKey);
      queryClient.setQueryData<WatchlistResponse>(
        watchlistKey,
        applyToggle(previous ?? { items: [], updatedAt: Date.now() }, vars),
      );
      return { previous };
    },
    onSuccess: (data) => queryClient.setQueryData(watchlistKey, data),
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(watchlistKey, ctx.previous);
      else void queryClient.invalidateQueries({ queryKey: watchlistKey });
      onError?.();
    },
  });
}
