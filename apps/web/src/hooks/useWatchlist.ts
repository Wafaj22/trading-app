import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/core/api-client';

export const watchlistKey = ['watchlist'] as const;

/** This device's watchlist (step 12 adds add/remove). */
export function useWatchlist() {
  return useQuery({ queryKey: watchlistKey, queryFn: () => apiRequest('getWatchlist') });
}
