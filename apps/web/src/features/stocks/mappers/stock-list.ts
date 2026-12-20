/** Exchange tabs of the stock list (Main.dc.html). `all` sends no exchange filter. */
export const STOCK_LIST_EXCHANGES = [
  { value: 'all', label: 'All' },
  { value: 'NASDAQ', label: 'NASDAQ' },
  { value: 'NYSE', label: 'NYSE' },
  { value: 'ARCA', label: 'ARCA · ETFs' },
] as const;

export type StockListExchange = (typeof STOCK_LIST_EXCHANGES)[number]['value'];

export const STOCK_LIST_COPY = {
  title: 'Stocks',
  sectionTitle: 'All stocks',
  sectionMeta: 'Active · tradable',
  listLabel: 'Stocks',
  loadingLabel: 'Loading stocks',
  loadingMore: 'Loading more…',
  end: 'End of list',
  loadMoreError: 'Couldn’t load more.',
  errorTitle: 'Couldn’t load stocks',
  errorDescription: 'Check your connection and try again.',
  emptyTitle: 'No stocks',
  emptyDescription: 'No stocks on this exchange.',
  searchLabel: 'Search stocks',
  watchlistError: 'Couldn’t update your watchlist.',
} as const;
