import { PRICE_SOURCE } from './price-summary';

export const WATCHLIST_COPY = {
  title: 'Watchlist',
  addLabel: 'Add stock to watchlist',
  listLabel: 'Watchlist',
  loadingLabel: 'Loading watchlist',
  errorTitle: 'Couldn’t load your watchlist',
  errorDescription: 'Check your connection and try again.',
  emptyTitle: 'Your watchlist is empty',
  emptyDescription:
    'Tap the star on any stock to follow its price here. Your list syncs to linked devices.',
  emptyAction: 'Search stocks',
  watchlistError: 'Couldn’t update your watchlist.',
} as const;

/** "1 stock", "3 stocks". */
export function toWatchlistCountText(count: number): string {
  return `${count} ${count === 1 ? 'stock' : 'stocks'}`;
}

/** "3 stocks · Source: IEX · Synced to linked devices". */
export function toWatchlistFooterText(count: number): string {
  return `${toWatchlistCountText(count)} · Source: ${PRICE_SOURCE} · Synced to linked devices`;
}
