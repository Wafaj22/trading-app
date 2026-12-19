import { useEffect, useState } from 'react';
import { useMarketStatus } from '@/hooks/useMarketStatus';
import { useWatchlist } from '@/hooks/useWatchlist';

const MIN_SPLASH_MS = 1_000;

/** True once market status and watchlist have settled (data or error) and the splash showed ~1 s. */
export function useSplashReady(): boolean {
  const market = useMarketStatus();
  const watchlist = useWatchlist();
  const [minElapsed, setMinElapsed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinElapsed(true), MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, []);

  return minElapsed && !market.isLoading && !watchlist.isLoading;
}
