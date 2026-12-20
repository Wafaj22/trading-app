/* eslint-disable react-refresh/only-export-components -- route wrappers live with the routes; this module is not hot-reloaded. */
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  useSearchParams,
  type RouteObject,
} from 'react-router';
import { TabBarDock } from '@/components/shared/TabBarDock';
import { AppTabBarView } from '@/features/app/AppTabBarView';
import { useBackButton } from '@/features/app/hooks/useBackButton';
import { StockDetailScreen } from '@/features/detail/StockDetailScreen';
import { ProfileScreen } from '@/features/profile/ProfileScreen';
import { SearchSheetView } from '@/features/search/SearchSheetView';
import { SplashScreen } from '@/features/splash/SplashScreen';
import { StockListScreen } from '@/features/stocks/StockListScreen';
import { WatchlistScreen } from '@/features/watchlist/WatchlistScreen';
import { routes } from '@/routes';

/** Root route: native back button handling around every screen. */
function AppShell() {
  useBackButton();
  return <Outlet />;
}

/**
 * Layout route for screens with the tab bar: renders it once so it persists across tabs.
 * Also mounts the search sheet once; the sheet reads its own open state, so this layout
 * does not re-render when it opens or closes.
 */
function TabLayout() {
  return (
    <>
      <Outlet />
      <TabBarDock>
        <AppTabBarView />
      </TabBarDock>
      <SearchSheetView />
    </>
  );
}

/** `/stocks` shows the list, or the watchlist with `?view=watchlist`. */
function StocksRoute() {
  const [params] = useSearchParams();
  return params.get('view') === 'watchlist' ? <WatchlistScreen /> : <StockListScreen />;
}

const appRoutes: RouteObject[] = [
  {
    element: <AppShell />,
    children: [
      { path: routes.splash, element: <SplashScreen /> },
      {
        // Every screen with the tab bar in the design (lists, detail, not found, profile).
        element: <TabLayout />,
        children: [
          { path: routes.stocks, element: <StocksRoute /> },
          { path: '/stocks/:symbol', element: <StockDetailScreen /> },
          { path: routes.profile, element: <ProfileScreen /> },
        ],
      },
      { path: '*', element: <Navigate to={routes.stocks} replace /> },
    ],
  },
];

export const router = createBrowserRouter(appRoutes);
