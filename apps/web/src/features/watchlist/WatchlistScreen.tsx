import { WatchlistToastText } from '@/components/domain/WatchlistToastText';
import { toWatchlistToast } from '@/mappers';
import { useMemo, useRef } from 'react';
import { AsyncStateView } from '@/components/shared/AsyncStateView';
import { ErrorBlock } from '@/components/shared/ErrorBlock';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { SkeletonRowList } from '@/components/shared/SkeletonPresets';
import { showToast } from '@/components/shared/showToast';
import { VirtualList } from '@/components/shared/VirtualList';
import { ListFooter } from '@/components/shared/ListFooter';
import { useStockListSubscriptions } from '@/hooks/useStockListSubscriptions';
import { StockRowView } from '@/features/stocks';
import { useConnectionState, useLastUpdatedText } from '@/hooks/useConnectionState';
import { useMarketStatus } from '@/hooks/useMarketStatus';
import { useOpenSearchSheet } from '@/hooks/useSearchSheet';
import { useToggleWatchlist, useWatchlist } from '@/hooks/useWatchlist';
import {
  WATCHLIST_COPY as COPY,
  toWatchlistCountText,
  toWatchlistFooterText,
} from './mappers/watchlist';
import { WatchlistEmpty } from './components/WatchlistEmpty';
import { WatchlistLayout } from './components/WatchlistLayout';

/** Row height of StockRow (h-19). */
const ROW_HEIGHT = 76;

/** Watchlist screen (Watchlist.dc.html, WatchlistEmpty.dc.html). */
export function WatchlistScreen() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const watchlist = useWatchlist();
  const { status } = useMarketStatus();
  const connection = useConnectionState();
  const lastUpdatedText = useLastUpdatedText();
  const toggle = useToggleWatchlist({
    onSuccess: ({ item, add }) =>
      showToast.success(<WatchlistToastText {...toWatchlistToast(item.symbol, add)} />),
    onError: () => showToast.error(COPY.watchlistError),
  });
  const items = useMemo(() => watchlist.data?.items ?? [], [watchlist.data]);
  const symbols = useMemo(() => items.map((i) => i.symbol), [items]);
  const onRangeChange = useStockListSubscriptions(symbols);
  const market = status?.phase ?? 'OPEN';
  const openSearch = useOpenSearchSheet();

  return (
    <WatchlistLayout
      title={COPY.title}
      addLabel={COPY.addLabel}
      onAdd={openSearch}
      market={status}
      connection={connection}
      lastUpdatedText={lastUpdatedText}
      scrollRef={scrollRef}
    >
      <AsyncStateView
        isLoading={watchlist.isPending}
        isError={watchlist.isError && !watchlist.data}
        isEmpty={items.length === 0}
        loading={<SkeletonRowList label={COPY.loadingLabel} />}
        error={
          <ErrorBlock
            title={COPY.errorTitle}
            description={COPY.errorDescription}
            onRetry={() => void watchlist.refetch()}
            className="mx-5 mt-4"
          />
        }
        empty={
          <WatchlistEmpty
            title={COPY.emptyTitle}
            description={COPY.emptyDescription}
            actionLabel={COPY.emptyAction}
            onAction={openSearch}
          />
        }
      >
        <SectionHeader variant="count">{toWatchlistCountText(items.length)}</SectionHeader>
        <VirtualList
          items={items}
          getKey={(item) => item.symbol}
          estimateSize={ROW_HEIGHT}
          scrollElementRef={scrollRef}
          onRangeChange={onRangeChange}
          aria-label={COPY.listLabel}
          footer={<ListFooter state="end" text={toWatchlistFooterText(items.length)} />}
          renderItem={(item) => (
            <StockRowView
              item={item}
              market={market}
              starred
              starDisabled={connection === 'offline'}
              onToggleStar={(item, add) => toggle.mutate({ item, add })}
            />
          )}
        />
      </AsyncStateView>
    </WatchlistLayout>
  );
}
