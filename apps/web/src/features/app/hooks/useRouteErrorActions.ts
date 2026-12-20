import { useEffect } from 'react';
import { useLocation, useNavigate, useRouteError } from 'react-router';
import { routes } from '@/routes';

/** Actions for a route's error fallback. A new navigation clears the route error. */
export function useRouteErrorActions() {
  const error = useRouteError();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (import.meta.env.DEV) console.error(error);
  }, [error]);

  return {
    retry: () => void navigate(pathname + search, { replace: true }),
    goToStocks: () => void navigate(routes.stocks, { replace: true }),
    reload: () => window.location.reload(),
  };
}
