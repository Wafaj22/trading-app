import { lazy } from 'react';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { StockDetailView } from '@/features/detail/StockDetailView';
import { ProfileView } from '@/features/profile/ProfileView';
import { AppShellView } from '@/features/shell/AppShellView';
import { routes } from '@/features/shell/routes';
import { TabLayoutView } from '@/features/shell/TabLayoutView';
import { StocksRouteView } from '@/features/shell/StocksRouteView';
import { SplashView } from '@/features/splash/SplashView';

// Dev-only gallery; the import.meta.env.DEV guard drops it from production builds.
const UiGallery = import.meta.env.DEV
  ? lazy(() => import('./dev/UiGallery').then((m) => ({ default: m.UiGallery })))
  : null;

const appRoutes: RouteObject[] = [
  {
    element: <AppShellView />,
    children: [
      { path: routes.splash, element: <SplashView /> },
      {
        // Every screen with the tab bar in the design (lists, detail, not found, profile).
        element: <TabLayoutView />,
        children: [
          { path: routes.stocks, element: <StocksRouteView /> },
          { path: '/stocks/:symbol', element: <StockDetailView /> },
          { path: routes.profile, element: <ProfileView /> },
        ],
      },
      ...(UiGallery ? [{ path: routes.devUi, element: <UiGallery /> }] : []),
      { path: '*', element: <Navigate to={routes.stocks} replace /> },
    ],
  },
];

export const router = createBrowserRouter(appRoutes);
