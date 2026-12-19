import type { TimeRange } from '@trading/contracts';

/** App paths; screens and links build URLs only through these. */
export const routes = {
  splash: '/',
  stocks: '/stocks',
  watchlist: '/stocks?view=watchlist',
  profile: '/profile',
  stock: (symbol: string, range?: TimeRange) =>
    `/stocks/${encodeURIComponent(symbol)}${range ? `?range=${range}` : ''}`,
  devUi: '/dev/ui',
} as const;

export type TabKey = 'stocks' | 'watchlist' | 'profile';
