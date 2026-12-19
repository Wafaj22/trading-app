import { useQuery } from '@tanstack/react-query';
import { TimeRange } from '@trading/contracts';
import { useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { ApiClientError, apiRequest } from '@/core/api-client';

const DEFAULT_RANGE: TimeRange = '1D';

/**
 * Symbol and range from `/stocks/:symbol?range=`. An invalid range is replaced with 1D;
 * `notFound` is true when the API answers 404 for the symbol.
 */
export function useStockRoute(): {
  symbol: string;
  range: TimeRange;
  notFound: boolean;
  isLoading: boolean;
} {
  const { symbol = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const parsed = TimeRange.safeParse(params.get('range'));
  const range = parsed.success ? parsed.data : DEFAULT_RANGE;
  const rawRange = params.get('range');

  useEffect(() => {
    if (rawRange !== null && !TimeRange.safeParse(rawRange).success) {
      setParams(
        (p) => {
          p.set('range', DEFAULT_RANGE);
          return p;
        },
        { replace: true },
      );
    }
  }, [rawRange, setParams]);

  const stock = useQuery({
    queryKey: ['stock', symbol],
    queryFn: () => apiRequest('getStock', { params: { symbol } }),
    retry: (count, error) =>
      !(error instanceof ApiClientError && error.status === 404) && count < 1,
  });
  const notFound = stock.error instanceof ApiClientError && stock.error.status === 404;
  return { symbol, range, notFound, isLoading: stock.isLoading };
}
