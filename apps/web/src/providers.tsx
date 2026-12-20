import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { startLifecycle } from '@/core/lifecycle';
import { setupNativeChrome } from '@/core/native';
import { watchlistKey } from '@/hooks/useWatchlist';

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } },
  });
}

/** App-wide providers: TanStack Query and the app lifecycle (device ID, socket, online state). */
export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  useEffect(() => void setupNativeChrome(), []);

  useEffect(
    () =>
      startLifecycle({
        onResume: () => void queryClient.invalidateQueries(),
        onWatchlistChanged: () => void queryClient.invalidateQueries({ queryKey: watchlistKey }),
      }),
    [queryClient],
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
