/* eslint-disable react-refresh/only-export-components -- route wrappers live with the routes; this module is not hot-reloaded. */
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  useSearchParams,
  type RouteObject,
} from 'react-router';
import type { ReactNode } from 'react';
import { TabBarDock } from '@/components/shared/TabBarDock';
import { AppErrorView, AppTabBarView, ScreenErrorView, useBackButton } from '@/features/app';
import { StockDetailScreen } from '@/features/detail';
import { ProfileScreen } from '@/features/profile';
import { SearchSheetView } from '@/features/search';
import { SplashScreen } from '@/features/splash';
import { StockListScreen } from '@/features/stocks';
import { WatchlistScreen } from '@/features/watchlist';
import { useDevCrash } from '@/hooks/useDevCrash';
import { routes } from '@/routes';

/** Root route: native back button handling around every screen. */
function AppShell() {
  useBackButton();
  useDevCrash('shell');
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

/** Route wrapper for a tab layout screen (dev: lets the scenario panel crash the screen). */
function Screen({ children }: { children: ReactNode }) {
  useDevCrash('screen');
  return children;
}

/** `/stocks` shows the list, or the watchlist with `?view=watchlist`. */
function StocksRoute() {
  const [params] = useSearchParams();
  return params.get('view') === 'watchlist' ? <WatchlistScreen /> : <StockListScreen />;
}

const appRoutes: RouteObject[] = [
  {
    element: <AppShell />,
    // Last fallback: a render crash outside a screen (shell, tab bar).
    errorElement: <AppErrorView />,
    children: [
      { path: routes.splash, element: <SplashScreen /> },
      {
        // Every screen with the tab bar in the design (lists, detail, not found, profile).
        element: <TabLayout />,
        children: [
          // A screen crash keeps the tab bar; only the screen shows the error.
          {
            path: routes.stocks,
            element: (
              <Screen>
                <StocksRoute />
              </Screen>
            ),
            errorElement: <ScreenErrorView />,
          },
          {
            path: '/stocks/:symbol',
            element: (
              <Screen>
                <StockDetailScreen />
              </Screen>
            ),
            errorElement: <ScreenErrorView />,
          },
          {
            path: routes.profile,
            element: (
              <Screen>
                <ProfileScreen />
              </Screen>
            ),
            errorElement: <ScreenErrorView />,
          },
        ],
      },
      { path: '*', element: <Navigate to={routes.stocks} replace /> },
    ],
  },
];

export const router = createBrowserRouter(appRoutes);
