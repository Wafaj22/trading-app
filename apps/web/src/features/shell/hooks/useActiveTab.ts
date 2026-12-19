import { useLocation, useSearchParams } from 'react-router';
import type { TabKey } from '../routes';

/** Which tab the current URL belongs to (detail pages belong to Stocks). */
export function useActiveTab(): TabKey {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  if (pathname.startsWith('/profile')) return 'profile';
  if (pathname === '/stocks' && params.get('view') === 'watchlist') return 'watchlist';
  return 'stocks';
}
