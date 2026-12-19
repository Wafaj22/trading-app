import { AsyncStateView } from '@/components/shared/AsyncStateView';
import { ErrorBlock } from '@/components/shared/ErrorBlock';
import { SkeletonRowList } from '@/components/shared/SkeletonPresets';
import { showToast } from '@/components/shared/showToast';
import { RouterLink } from '@/features/shell/RouterLink';
import { routes } from '@/features/shell/routes';
import { useConnectionState } from '@/hooks/useConnectionState';
import { useSearchSheetState } from '@/hooks/useSearchSheet';
import { useToggleWatchlist, useWatchlistSymbols } from '@/hooks/useWatchlist';
import {
  SEARCH_COPY as COPY,
  toSearchEmptyVM,
  toSearchFiltersVM,
  toSearchResultsTitle,
  toSearchResultVM,
} from '@/view-models/search';
import { SearchEmpty } from './components/SearchEmpty';
import { SearchHint } from './components/SearchHint';
import { SearchResultRow } from './components/SearchResultRow';
import { SearchSheetFrame, SearchSheetLayout } from './components/SearchSheetLayout';
import { useStockSearch } from './hooks/useStockSearch';

/** Search sheet, mounted once in the tab layout. Only this view reads the open state. */
export function SearchSheetView() {
  const { open, hide } = useSearchSheetState();
  return (
    <SearchSheetFrame open={open} onClose={hide} title={COPY.sheetTitle}>
      <SearchSheetContent onClose={hide} />
    </SearchSheetFrame>
  );
}

/**
 * Holds query, filters and results. Mounted by the drawer only while the sheet is open
 * (or closing), so they reset each time it opens.
 */
function SearchSheetContent({ onClose }: { onClose: () => void }) {
  const search = useStockSearch();
  const connection = useConnectionState();
  const watchlist = useWatchlistSymbols();
  const toggle = useToggleWatchlist({ onError: () => showToast.error(COPY.watchlistError) });
  const showList = !search.isIdle && !search.invalid && !search.isLoading && !search.isError;

  return (
    <SearchSheetLayout
      onClose={onClose}
      copy={COPY}
      query={search.query}
      onQueryChange={search.setQuery}
      invalid={search.invalid}
      filters={toSearchFiltersVM(search.filters)}
      onExchangeChange={search.setExchange}
      onFlagToggle={search.toggleFlag}
      resultsTitle={
        showList && search.items.length > 0
          ? toSearchResultsTitle(search.items.length, search.hasMore)
          : undefined
      }
    >
      {search.isIdle ? (
        <SearchHint text={COPY.hint} />
      ) : (
        <AsyncStateView
          isLoading={!search.invalid && search.isLoading}
          isError={!search.invalid && search.isError}
          isEmpty={search.invalid || search.items.length === 0}
          loading={<SkeletonRowList label={COPY.loadingLabel} />}
          error={
            <ErrorBlock
              title={COPY.errorTitle}
              description={COPY.errorDescription}
              onRetry={search.refetch}
              className="mt-4"
            />
          }
          empty={
            <SearchEmpty
              empty={toSearchEmptyVM(search.query, search.filters, search.invalid)}
              clearLabel={COPY.clear}
              onClear={search.reset}
            />
          }
        >
          <ul aria-label={COPY.resultsLabel} aria-busy={search.isPending}>
            {search.items.map((item) => {
              const added = watchlist.has(item.symbol);
              return (
                <li key={item.symbol}>
                  <SearchResultRow
                    result={toSearchResultVM(item)}
                    href={routes.stock(item.symbol)}
                    linkComponent={RouterLink}
                    added={added}
                    toggleDisabled={connection === 'offline'}
                    onToggle={() => toggle.mutate({ item, add: !added })}
                    onNavigate={onClose}
                  />
                </li>
              );
            })}
          </ul>
        </AsyncStateView>
      )}
    </SearchSheetLayout>
  );
}
