import { isValidSearchQuery } from '@trading/contracts';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { apiRequest } from '@/core/api-client';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { ALL_EXCHANGES, type SearchFilterState, type SearchFlag } from '@/view-models/search';

export const SEARCH_LIMIT = 50;
const DEBOUNCE_MS = 300;

const NO_FILTERS: SearchFilterState = { exchange: ALL_EXCHANGES, flags: [] };

/** Query text, filters and results of the search sheet. Searches only when there is text. */
export function useStockSearch() {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilterState>(NO_FILTERS);
  const debounced = useDebouncedValue(query.trim(), DEBOUNCE_MS);
  const trimmed = query.trim();
  const invalid = trimmed !== '' && !isValidSearchQuery(trimmed);
  const enabled = debounced !== '' && isValidSearchQuery(debounced);

  const result = useQuery({
    queryKey: ['stocks', 'search', { q: debounced, ...filters }],
    queryFn: () =>
      apiRequest('listStocks', {
        query: {
          q: debounced,
          exchange: filters.exchange === ALL_EXCHANGES ? undefined : filters.exchange,
          ...Object.fromEntries(filters.flags.map((f) => [f, true])),
          limit: SEARCH_LIMIT,
        },
      }),
    enabled,
    placeholderData: keepPreviousData,
  });

  const isIdle = trimmed === '';
  const failed = enabled && result.isError && !result.data;
  // Previous results stay visible while the next search is pending.
  const showData = !isIdle && !invalid;

  return {
    query,
    setQuery,
    filters,
    setExchange: (exchange: string) => setFilters((f) => ({ ...f, exchange })),
    toggleFlag: (flag: SearchFlag) =>
      setFilters((f) => ({
        ...f,
        flags: f.flags.includes(flag) ? f.flags.filter((x) => x !== flag) : [...f.flags, flag],
      })),
    reset: () => {
      setQuery('');
      setFilters(NO_FILTERS);
    },
    /** Text being typed, or nothing to search yet. */
    isIdle,
    invalid,
    /** No results to show yet for the text typed (includes the debounce wait). */
    isLoading: !isIdle && !invalid && !result.data && !failed,
    /** Typing or refetching after a change; results shown may be stale. */
    isPending: trimmed !== debounced || (enabled && result.isFetching),
    isError: failed,
    refetch: () => void result.refetch(),
    items: showData ? (result.data?.items ?? []) : [],
    hasMore: showData ? (result.data?.hasMore ?? false) : false,
  };
}
