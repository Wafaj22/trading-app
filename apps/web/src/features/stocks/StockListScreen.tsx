import { WatchlistToastText } from '@/components/domain/WatchlistToastText';
import { toWatchlistToast } from '@/mappers';
import { Inbox } from 'lucide-react';
import { useMemo, useRef } from 'react';
import { ErrorBlock } from '@/components/shared/ErrorBlock';
import { EmptyState } from '@/components/shared/EmptyState';
import { AsyncStateView } from '@/components/shared/AsyncStateView';
import { SkeletonRowList } from '@/components/shared/SkeletonPresets';
import { showToast } from '@/components/shared/showToast';
import { VirtualList } from '@/components/shared/VirtualList';
import {
  useConnectionBannerState,
  useConnectionState,
  useLastUpdatedText,
} from '@/hooks/useConnectionState';
import { useMarketStatus } from '@/hooks/useMarketStatus';
import { useOpenSearchSheet } from '@/hooks/useSearchSheet';
import { useToggleWatchlist, useWatchlistSymbols } from '@/hooks/useWatchlist';
import { STOCK_LIST_COPY as COPY, STOCK_LIST_EXCHANGES } from './mappers/stock-list';
import { ListFooter } from '@/components/shared/ListFooter';
import { StockListLayout } from './components/StockListLayout';
import { useStockList } from './hooks/useStockList';
import { useStockListSubscriptions } from '@/hooks/useStockListSubscriptions';
import { StockRowView } from './StockRowView';

/** Row height of StockRow (h-19). */
const ROW_HEIGHT = 76;

/** Stock list screen (Main.dc.html, MainLoading.dc.html). */
export function StockListScreen() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const list = useStockList();
  const { status } = useMarketStatus();
  const connection = useConnectionState();
  const banner = useConnectionBannerState(connection);
  const lastUpdatedText = useLastUpdatedText();
  const watchlist = useWatchlistSymbols();
  const toggle = useToggleWatchlist({
    onSuccess: ({ item, add }) =>
      showToast.success(<WatchlistToastText {...toWatchlistToast(item.symbol, add)} />),
    onError: () => showToast.error(COPY.watchlistError),
  });
  const symbols = useMemo(() => list.items.map((i) => i.symbol), [list.items]);
  const onRangeChange = useStockListSubscriptions(symbols);
  const openSearch = useOpenSearchSheet();
  const market = status?.phase ?? 'OPEN';

  const footer = list.loadMoreError ? (
    <ListFooter state="error" text={COPY.loadMoreError} onRetry={list.loadMore} />
  ) : list.isLoadingMore || list.hasMore ? (
    <ListFooter state="loading" text={COPY.loadingMore} />
  ) : (
    <ListFooter state="end" text={COPY.end} />
  );

  return (
    <StockListLayout
      title={COPY.title}
      searchLabel={COPY.searchLabel}
      onSearch={openSearch}
      market={status}
      connection={connection}
      banner={banner}
      lastUpdatedText={lastUpdatedText}
      sectionTitle={COPY.sectionTitle}
      sectionMeta={COPY.sectionMeta}
      exchanges={STOCK_LIST_EXCHANGES}
      exchange={list.exchange}
      onExchangeChange={list.setExchange}
      scrollRef={scrollRef}
    >
      <AsyncStateView
        isLoading={list.isLoading}
        isError={list.isError}
        isEmpty={list.items.length === 0}
        loading={<SkeletonRowList label={COPY.loadingLabel} />}
        error={
          <ErrorBlock
            title={COPY.errorTitle}
            description={COPY.errorDescription}
            onRetry={list.refetch}
            className="mx-5 mt-4"
          />
        }
        empty={
          <EmptyState
            layout="section"
            icon={<Inbox />}
            title={COPY.emptyTitle}
            description={COPY.emptyDescription}
          />
        }
      >
        <VirtualList
          items={list.items}
          getKey={(item) => item.symbol}
          estimateSize={ROW_HEIGHT}
          scrollElementRef={scrollRef}
          onRangeChange={onRangeChange}
          onEndReached={list.loadMore}
          aria-label={COPY.listLabel}
          footer={footer}
          renderItem={(item) => (
            <StockRowView
              item={item}
              market={market}
              starred={watchlist.has(item.symbol)}
              starDisabled={connection === 'offline'}
              onToggleStar={(item, add) => toggle.mutate({ item, add })}
            />
          )}
        />
      </AsyncStateView>
    </StockListLayout>
  );
}
