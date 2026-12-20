import type { StockListItem } from '@trading/contracts';
import { avatarTintIndex, formatPrice, display, type DisplayText } from '@/mappers';

export type SearchFlag = 'fractionable' | 'shortable' | 'marginable' | 'tradable';

const FLAG_LABELS: Record<SearchFlag, string> = {
  fractionable: 'Fractionable',
  shortable: 'Shortable',
  marginable: 'Marginable',
  tradable: 'Tradable',
};
const FLAG_ORDER: SearchFlag[] = ['fractionable', 'shortable', 'marginable', 'tradable'];

export type SearchResultVM = {
  symbol: string;
  name: string;
  exchange: string;
  avatarIndex: number;
  priceText: DisplayText;
  /** Plain caption: "Fractionable · Shortable · Marginable", or "Tradable" / "Not tradable". */
  flagsText: string;
  addLabel: string;
  removeLabel: string;
};

export function toSearchResultVM(item: StockListItem): SearchResultVM {
  const flags = FLAG_ORDER.filter((f) => f !== 'tradable' && item[f]).map((f) => FLAG_LABELS[f]);
  return {
    symbol: item.symbol,
    name: item.name,
    exchange: item.exchange,
    avatarIndex: avatarTintIndex(item.symbol),
    priceText: display(formatPrice(item.price?.price)),
    flagsText: flags.length ? flags.join(' · ') : item.tradable ? 'Tradable' : 'Not tradable',
    addLabel: `Add ${item.symbol} to watchlist`,
    removeLabel: `Remove ${item.symbol} from watchlist`,
  };
}

export const ALL_EXCHANGES = 'All';
const SEARCH_EXCHANGES = [ALL_EXCHANGES, 'NASDAQ', 'NYSE', 'ARCA', 'AMEX'] as const;

export type SearchFilterState = { exchange: string; flags: SearchFlag[] };

export type SearchFiltersVM = {
  exchanges: { value: string; label: string; pressed: boolean }[];
  flags: { value: SearchFlag; label: string; pressed: boolean }[];
  activeCount: number;
};

export function toSearchFiltersVM(state: SearchFilterState): SearchFiltersVM {
  return {
    exchanges: SEARCH_EXCHANGES.map((e) => ({
      value: e,
      label: e,
      pressed: state.exchange === e,
    })),
    flags: FLAG_ORDER.map((f) => ({
      value: f,
      label: FLAG_LABELS[f],
      pressed: state.flags.includes(f),
    })),
    activeCount: (state.exchange === ALL_EXCHANGES ? 0 : 1) + state.flags.length,
  };
}

export const SEARCH_COPY = {
  sheetTitle: 'Search stocks',
  fieldLabel: 'Search stocks',
  placeholder: 'Search symbol or company',
  cancel: 'Cancel',
  exchangeLabel: 'Exchange',
  hint: 'Search by symbol or company name',
  resultsLabel: 'Search results',
  loadingLabel: 'Searching',
  crashTitle: 'Something went wrong',
  crashDescription: 'This part of the app hit a problem.',
  errorTitle: 'Couldn’t search stocks',
  errorDescription: 'Check your connection and try again.',
  clear: 'Clear search & filters',
  watchlistError: 'Couldn’t update your watchlist.',
} as const;

/** "1 result", "12 results", "50+ results" (more than one page). */
export function toSearchResultsTitle(count: number, hasMore: boolean): string {
  if (hasMore) return `${count}+ results`;
  return `${count} ${count === 1 ? 'result' : 'results'}`;
}

export type SearchEmptyVM = { title: string; description: string };

/** Empty state for an invalid query, no match with filters, or no match. */
export function toSearchEmptyVM(
  query: string,
  filters: SearchFilterState,
  invalid: boolean,
): SearchEmptyVM {
  const q = query.trim();
  if (invalid) {
    return {
      title: `“${q}” isn’t a valid symbol`,
      description: 'Symbols use letters, numbers and dots, like AAPL or BRK.B.',
    };
  }
  const active = [
    ...(filters.exchange === ALL_EXCHANGES ? [] : [filters.exchange]),
    ...FLAG_ORDER.filter((f) => filters.flags.includes(f)).map((f) => FLAG_LABELS[f]),
  ];
  if (active.length) {
    return {
      title: 'No stocks match these filters',
      description: `${q ? `Nothing for “${q}” with ` : 'Nothing with '}${active.join(' + ')}. Remove a filter to see more.`,
    };
  }
  return {
    title: `No results for “${q}”`,
    description: 'Check the spelling, or search by company name.',
  };
}
