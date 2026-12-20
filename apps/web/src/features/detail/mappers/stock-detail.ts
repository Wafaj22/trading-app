/** Copy of the stock detail screen (Detail*.dc.html, NotFound.dc.html). */
export const STOCK_DETAIL_COPY = {
  back: 'Back',
  loadingPrice: 'Loading price',
  loadingStats: 'Loading key stats',
  chartEmptyTitle: 'No price history for this range',
  chartEmptyDescription: 'There isn’t enough trading history to draw this range yet.',
  sectionCrashTitle: 'Something went wrong',
  sectionCrashDescription: 'This part of the app hit a problem.',
  chartErrorTitle: 'Couldn’t load the chart',
  chartErrorDescription: 'Check your connection and try again.',
  statsErrorTitle: 'Couldn’t load key stats',
  statsErrorDescription:
    'Valuation, price range, trading activity and dividends are unavailable right now. Prices above are still live.',
  errorTitle: 'Couldn’t load this stock',
  errorDescription: 'Check your connection and try again.',
  notFoundTitle: 'Stock not found',
  notFoundBefore: 'We couldn’t find ',
  notFoundAfter: '. Check the symbol, or search the stock list.',
  notFoundAction: 'Back to Stocks',
  watchlistError: 'Couldn’t update your watchlist.',
} as const;
