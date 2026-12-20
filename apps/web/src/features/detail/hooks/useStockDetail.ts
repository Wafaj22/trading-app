import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { StockListItem, TimeRange } from '@trading/contracts';
import { useMemo } from 'react';
import { ApiClientError, apiRequest } from '@/core/api-client';
import { useVisibleSubscriptions } from '@/hooks/useVisibleSubscriptions';
import { isNewer, usePrice } from '@/stores/price-store';
import { toChartVM, type ChartVM } from '../mappers/chart';
import { toKeyStatsVM, type KeyStatsVM } from '../mappers/key-stats';
import { toPriceSummaryVM, type PriceSummaryVM } from '../mappers/price-summary';
import { toRangeBarVM, type RangeBarVM } from '../mappers/range-bar';
import type { MarketPhase } from '@trading/contracts';

const isNotFound = (error: unknown) => error instanceof ApiClientError && error.status === 404;
const retry = (count: number, error: unknown) => !isNotFound(error) && count < 1;

type Section<T> = {
  data: T | undefined;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
};

type StockDetail = {
  isLoading: boolean;
  notFound: boolean;
  isError: boolean;
  refetch: () => void;
  /** Stock header data and the watchlist entry built from it. */
  stock: { symbol: string; name: string; exchange: string; item: StockListItem } | undefined;
  price: PriceSummaryVM | undefined;
  chart: Section<ChartVM>;
  stats: Section<{ stats: KeyStatsVM; range: RangeBarVM }>;
};

/**
 * Stock, metrics and history for one symbol, merged with the live price. The socket
 * subscribes to this symbol as the detail symbol while the screen is open.
 */
export function useStockDetail(
  symbol: string,
  range: TimeRange,
  market: MarketPhase,
  offline: boolean,
): StockDetail {
  const stockQuery = useQuery({
    queryKey: ['stock', symbol],
    queryFn: () => apiRequest('getStock', { params: { symbol } }),
    retry,
  });
  const notFound = isNotFound(stockQuery.error);
  const enabled = !notFound;
  const metricsQuery = useQuery({
    queryKey: ['stock', symbol, 'metrics'],
    queryFn: () => apiRequest('getStockMetrics', { params: { symbol } }),
    retry,
    enabled,
  });
  const historyQuery = useQuery({
    queryKey: ['stock', symbol, 'history', range],
    queryFn: () => apiRequest('getStockHistory', { params: { symbol }, query: { range } }),
    retry,
    enabled,
    placeholderData: keepPreviousData,
  });

  useVisibleSubscriptions({ visible: [], detail: notFound ? null : symbol });

  const live = usePrice(symbol);
  const base = stockQuery.data?.price ?? null;
  const latest = live && (!base || isNewer(live, base)) ? live : base;

  const data = stockQuery.data;
  const stock = useMemo(
    () =>
      data && {
        symbol: data.stock.symbol,
        name: data.stock.name,
        exchange: data.stock.exchange,
        item: { ...data.stock, price: data.price },
      },
    [data],
  );
  const price = useMemo(
    () => (data ? toPriceSummaryVM(latest, market, { offline }) : undefined),
    [data, latest, market, offline],
  );
  const chart = useMemo(
    () => historyQuery.data && toChartVM(symbol, historyQuery.data.candles, range),
    [historyQuery.data, symbol, range],
  );
  const metrics = metricsQuery.data;
  const latestValue = latest?.price;
  const stats = useMemo(
    () => metrics && { stats: toKeyStatsVM(metrics), range: toRangeBarVM(metrics, latestValue) },
    [metrics, latestValue],
  );

  return {
    isLoading: stockQuery.isLoading,
    notFound,
    isError: stockQuery.isError && !notFound,
    refetch: () => void stockQuery.refetch(),
    stock,
    price,
    chart: {
      data: chart,
      isLoading: historyQuery.isLoading,
      isError: historyQuery.isError && !chart,
      refetch: () => void historyQuery.refetch(),
    },
    stats: {
      data: stats,
      isLoading: metricsQuery.isLoading,
      isError: metricsQuery.isError,
      refetch: () => void metricsQuery.refetch(),
    },
  };
}
