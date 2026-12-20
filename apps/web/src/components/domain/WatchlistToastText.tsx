import type { WatchlistToastVM } from '@/mappers';

/** Toast content for a watchlist change: bold symbol, then the action. */
export function WatchlistToastText({ symbol, text }: WatchlistToastVM) {
  return (
    <span>
      <b>{symbol}</b> {text}
    </span>
  );
}
