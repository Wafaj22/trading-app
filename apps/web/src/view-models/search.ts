import type { StockListItem } from '@trading/contracts';
import { avatarTintIndex, formatPrice } from '@trading/shared-domain';
import { display, type DisplayText } from './display';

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
export const SEARCH_EXCHANGES = [ALL_EXCHANGES, 'NASDAQ', 'NYSE', 'ARCA', 'AMEX'] as const;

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
