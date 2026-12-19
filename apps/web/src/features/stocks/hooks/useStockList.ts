import type { StockListItem } from '@trading/contracts';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { apiRequest } from '@/core/api-client';
import type { StockListExchange } from '@/view-models/stock-list';

const PAGE_SIZE = 30;

/** Paged stock list for the selected exchange tab. */
export function useStockList() {
  const [exchange, setExchange] = useState<StockListExchange>('all');
  const query = useInfiniteQuery({
    queryKey: ['stocks', { exchange, tradable: true }],
    queryFn: ({ pageParam }) =>
      apiRequest('listStocks', {
        query: {
          exchange: exchange === 'all' ? undefined : exchange,
          // The section says "Active · tradable".
          tradable: true,
          cursor: pageParam ?? undefined,
          limit: PAGE_SIZE,
        },
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => (last.hasMore ? last.nextCursor : undefined),
  });
  const items = useMemo<StockListItem[]>(
    () => query.data?.pages.flatMap((p) => p.items) ?? [],
    [query.data],
  );
  return {
    exchange,
    setExchange,
    items,
    isLoading: query.isPending,
    isError: query.isError && !query.data,
    refetch: () => void query.refetch(),
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    loadMoreError: query.isFetchNextPageError,
    loadMore: () => {
      if (query.hasNextPage && !query.isFetching) void query.fetchNextPage();
    },
  };
}
