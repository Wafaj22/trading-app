/** Success toast after a watchlist change (Toasts.dc.html): "<b>NVDA</b> added to Watchlist". */
export type WatchlistToastVM = { symbol: string; text: string };

export function toWatchlistToast(symbol: string, added: boolean): WatchlistToastVM {
  return { symbol, text: added ? 'added to Watchlist' : 'removed from Watchlist' };
}
