import { WatchlistToastText } from '@/components/domain/WatchlistToastText';
import { toWatchlistToast } from '@/mappers';
import { ConnectionBanner } from '@/components/domain/ConnectionBanner';
import { ErrorBlock } from '@/components/shared/ErrorBlock';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { SkeletonPrice } from '@/components/shared/SkeletonPresets';
import { showToast } from '@/components/shared/showToast';
import { RouterLink } from '@/components/shared/RouterLink';
import { routes } from '@/routes';
import {
  useConnectionBannerState,
  useConnectionState,
  useLastUpdatedText,
} from '@/hooks/useConnectionState';
import { useMarketStatus } from '@/hooks/useMarketStatus';
import { useToggleWatchlist, useWatchlistSymbols } from '@/hooks/useWatchlist';
import { STOCK_DETAIL_COPY as COPY } from './mappers/stock-detail';
import { ChartMessage } from './components/ChartMessage';
import { KeyStats } from './components/KeyStats';
import { PriceSummaryHeader, PriceSummaryPrice } from './components/PriceSummary';
import { RangeSelector } from './components/RangeSelector';
import { ChartSkeleton, KeyStatsSkeleton } from './components/StockDetailSkeleton';
import { StockDetailLayout } from './components/StockDetailLayout';
import { StockNotFound } from './components/StockNotFound';
import { ChartView } from './ChartView';
import { useStockDetail } from './hooks/useStockDetail';
import { useStockRoute } from './hooks/useStockRoute';

const MARKET_FALLBACK = { phase: 'OPEN', label: 'Market open' } as const;

/** Stock detail screen (Detail*.dc.html, NotFound.dc.html). */
export function StockDetailScreen() {
  const { symbol, range, setRange, goBack } = useStockRoute();
  const { status } = useMarketStatus();
  const connection = useConnectionState();
  const banner = useConnectionBannerState(connection);
  const lastUpdatedText = useLastUpdatedText();
  const offline = connection === 'offline';
  const market = status ?? MARKET_FALLBACK;
  const detail = useStockDetail(symbol, range, market.phase, offline);
  const watchlist = useWatchlistSymbols();
  const toggle = useToggleWatchlist({
    onSuccess: ({ item, add }) =>
      showToast.success(<WatchlistToastText {...toWatchlistToast(item.symbol, add)} />),
    onError: () => showToast.error(COPY.watchlistError),
  });

  if (detail.notFound) {
    return (
      <StockNotFound
        symbol={symbol}
        title={COPY.notFoundTitle}
        before={COPY.notFoundBefore}
        after={COPY.notFoundAfter}
        actionLabel={COPY.notFoundAction}
        actionHref={routes.stocks}
        backLabel={COPY.back}
        onBack={goBack}
        linkComponent={RouterLink}
      />
    );
  }

  const { stock } = detail;
  const starred = watchlist.has(symbol);
  const header = (
    <PriceSummaryHeader
      symbol={stock?.symbol ?? symbol}
      name={stock?.name ?? ''}
      exchange={stock?.exchange ?? ''}
      starred={starred}
      starDisabled={!stock || offline}
      onToggleStar={() => stock && toggle.mutate({ item: stock.item, add: !starred })}
      onBack={goBack}
    />
  );
  const overlay = banner && (
    <ConnectionBanner
      state={banner}
      lastUpdatedText={lastUpdatedText}
      className="absolute inset-x-5 bottom-tab-bar z-20"
    />
  );

  if (detail.isError) {
    return (
      <StockDetailLayout
        header={header}
        overlay={overlay}
        stats={
          <ErrorBlock
            title={COPY.errorTitle}
            description={COPY.errorDescription}
            onRetry={detail.refetch}
            className="mx-5 mt-4"
          />
        }
      />
    );
  }

  const { chart, stats } = detail;
  return (
    <StockDetailLayout
      header={header}
      overlay={overlay}
      price={
        detail.price ? (
          <PriceSummaryPrice price={detail.price} market={market} connection={connection} />
        ) : (
          <SkeletonPrice label={COPY.loadingPrice} />
        )
      }
      chart={
        <ErrorBoundary
          resetKeys={[symbol, range]}
          fallback={(reset) => (
            <ChartMessage
              variant="error"
              title={COPY.sectionCrashTitle}
              description={COPY.sectionCrashDescription}
              retryLabel="Try again"
              onRetry={reset}
            />
          )}
        >
          {chart.isLoading ? (
            <ChartSkeleton />
          ) : chart.isError ? (
            <ChartMessage
              variant="error"
              title={COPY.chartErrorTitle}
              description={COPY.chartErrorDescription}
              retryLabel="Try again"
              onRetry={chart.refetch}
            />
          ) : !chart.data || chart.data.isEmpty ? (
            <ChartMessage
              variant="empty"
              title={COPY.chartEmptyTitle}
              description={COPY.chartEmptyDescription}
            />
          ) : (
            <ChartView chart={chart.data} />
          )}
        </ErrorBoundary>
      }
      rangeSelector={<RangeSelector value={range} onValueChange={setRange} />}
      stats={
        <ErrorBoundary
          resetKeys={[symbol]}
          fallback={(reset) => (
            <ErrorBlock
              title={COPY.sectionCrashTitle}
              description={COPY.sectionCrashDescription}
              onRetry={reset}
              className="mx-5 mt-4"
            />
          )}
        >
          {stats.isLoading ? (
            <KeyStatsSkeleton label={COPY.loadingStats} />
          ) : stats.data ? (
            <KeyStats stats={stats.data.stats} range={stats.data.range} />
          ) : (
            <ErrorBlock
              title={COPY.statsErrorTitle}
              description={COPY.statsErrorDescription}
              onRetry={stats.refetch}
              className="mx-5 mt-4"
            />
          )}
        </ErrorBoundary>
      }
    />
  );
}
