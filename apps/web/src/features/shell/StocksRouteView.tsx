import { useSearchParams } from 'react-router';
import { StockListView } from '@/features/stocks/StockListView';
import { WatchlistView } from '@/features/watchlist/WatchlistView';

/** `/stocks` shows the list, or the watchlist with `?view=watchlist`. */
export function StocksRouteView() {
  const [params] = useSearchParams();
  return params.get('view') === 'watchlist' ? <WatchlistView /> : <StockListView />;
}
