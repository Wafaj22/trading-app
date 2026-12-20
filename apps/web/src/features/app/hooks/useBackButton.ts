import { App } from '@capacitor/app';
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { backStack } from '@/core/back-stack';
import { isNative } from '@/core/native';
import { routes } from '@/routes';

/**
 * Android back button: close the open sheet; on Stocks minimize the app;
 * on the other tab roots go to Stocks; elsewhere go back (or to Stocks with no history).
 */
export function useBackButton(): void {
  const navigate = useNavigate();
  const location = useLocation();
  const locationRef = useRef(location);
  locationRef.current = location;

  useEffect(() => {
    if (!isNative) return;
    const listener = App.addListener('backButton', () => {
      if (backStack.closeTop()) return;
      const { pathname, search } = locationRef.current;
      const view = new URLSearchParams(search).get('view');
      if (pathname === routes.stocks && view !== 'watchlist') {
        void App.minimizeApp().catch(() => undefined);
      } else if (pathname === routes.stocks || pathname === routes.profile) {
        void navigate(routes.stocks);
      } else if ((window.history.state as { idx?: number } | null)?.idx) {
        void navigate(-1);
      } else {
        void navigate(routes.stocks, { replace: true });
      }
    });
    return () => void listener.then((l) => l.remove());
  }, [navigate]);
}
