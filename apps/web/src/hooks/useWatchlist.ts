import type { StockListItem, WatchlistResponse } from '@trading/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { apiRequest } from '@/core/api-client';
import { postToTabs } from '@/core/tab-leader';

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

/** Puts `symbol` back the way it was before one change: `before` at `index`, or absent. */
function undoToggle(
  list: WatchlistResponse,
  symbol: string,
  before: StockListItem | null,
  index: number,
): WatchlistResponse {
  const rest = list.items.filter((i) => i.symbol !== symbol);
  if (!before) return { ...list, items: rest };
  const items = [...rest];
  items.splice(Math.min(index, items.length), 0, before);
  return { ...list, items };
}

const watchlistMutationKey = ['watchlist', 'toggle'] as const;

/**
 * Adds or removes a stock. Each tap updates the cache at once; requests share one
 * scope so they reach the server in tap order. Server replies are applied only when
 * no newer change is pending, and a failure undoes just its own change.
 */
export function useToggleWatchlist({
  onSuccess,
  onError,
}: { onSuccess?: (vars: ToggleVars) => void; onError?: () => void } = {}) {
  const queryClient = useQueryClient();
  const pendingCount = () => queryClient.isMutating({ mutationKey: watchlistMutationKey });
  return useMutation({
    mutationKey: watchlistMutationKey,
    scope: { id: 'watchlist' },
    mutationFn: ({ item, add }: ToggleVars) =>
      apiRequest(add ? 'addWatchlistItem' : 'removeWatchlistItem', {
        params: { symbol: item.symbol },
      }),
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey: watchlistKey });
      const current = queryClient.getQueryData<WatchlistResponse>(watchlistKey) ?? {
        items: [],
        updatedAt: Date.now(),
      };
      const index = current.items.findIndex((i) => i.symbol === vars.item.symbol);
      queryClient.setQueryData<WatchlistResponse>(watchlistKey, applyToggle(current, vars));
      return { before: index >= 0 ? current.items[index]! : null, index };
    },
    onSuccess: (data, vars) => {
      onSuccess?.(vars);
      postToTabs({ type: 'watchlist.changed' });
      // This mutation still counts as pending here; > 1 means newer taps are queued.
      if (pendingCount() <= 1) queryClient.setQueryData(watchlistKey, data);
    },
    onError: (_err, vars, ctx) => {
      const current = queryClient.getQueryData<WatchlistResponse>(watchlistKey);
      if (ctx && current) {
        queryClient.setQueryData(
          watchlistKey,
          undoToggle(current, vars.item.symbol, ctx.before, ctx.index),
        );
      }
      if (pendingCount() <= 1) void queryClient.invalidateQueries({ queryKey: watchlistKey });
      onError?.();
    },
  });
}
