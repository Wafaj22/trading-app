import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { routes } from '@/features/shell/routes';
import { SplashScreen } from './components/SplashScreen';
import { useSplashReady } from './hooks/useSplashReady';

/** Shows the splash until data is ready, then replaces itself with the stock list. */
export function SplashView() {
  const ready = useSplashReady();
  const navigate = useNavigate();
  useEffect(() => {
    if (ready) void navigate(routes.stocks, { replace: true });
  }, [ready, navigate]);
  return <SplashScreen />;
}
