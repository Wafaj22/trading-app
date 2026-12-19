import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { apiRequest } from '@/core/api-client';
import { toMarketStatusVM, type MarketStatusVM } from '@/view-models/market-status';

const FALLBACK_REFETCH_MS = 60_000;
/** setTimeout overflows past ~24.8 days. */
const MAX_TIMEOUT_MS = 2 ** 31 - 1;

export const marketStatusKey = ['market-status'] as const;

/** Market phase; refetches when `nextChangeAt` passes, and every 60 s as a fallback. */
export function useMarketStatus(): {
  status: MarketStatusVM | undefined;
  isLoading: boolean;
  isError: boolean;
} {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: marketStatusKey,
    queryFn: () => apiRequest('getMarketStatus'),
    refetchInterval: FALLBACK_REFETCH_MS,
  });
  const nextChangeAt = data?.nextChangeAt ?? null;

  useEffect(() => {
    if (nextChangeAt === null) return;
    const delay = Math.min(MAX_TIMEOUT_MS, Math.max(0, nextChangeAt - Date.now()) + 1_000);
    const timer = setTimeout(() => void refetch(), delay);
    return () => clearTimeout(timer);
  }, [nextChangeAt, refetch]);

  const status = useMemo(() => (data ? toMarketStatusVM(data) : undefined), [data]);
  return { status, isLoading, isError };
}
