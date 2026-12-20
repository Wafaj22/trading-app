import { App } from '@capacitor/app';
import { Network } from '@capacitor/network';
import { usePriceStore } from '@/stores/price-store';
import { ensureDeviceId } from './api-client';
import { isNative } from './native';
import { onTabMessage } from './tab-leader';
import { wsClient } from './ws-client';

/**
 * Starts the app: device ID, socket, online, visibility and page-close listeners.
 * `onResume` runs when the app comes back (visible or online), e.g. to refetch queries.
 * `onWatchlistChanged` runs when another tab changed the watchlist.
 * Native: Capacitor Network and App state; web: window and document events.
 */
export function startLifecycle({
  onResume,
  onWatchlistChanged,
}: { onResume?: () => void; onWatchlistChanged?: () => void } = {}): () => void {
  const store = usePriceStore.getState;
  void ensureDeviceId();

  const handleOnline = () => {
    store().setOnline(true);
    wsClient.reconnect();
    onResume?.();
  };
  const handleOffline = () => store().setOnline(false);
  const handleActive = (active: boolean) => {
    wsClient.setVisible(active);
    if (!active) return;
    // The OS may have killed the socket while the app was suspended without a close event yet.
    if (isNative) wsClient.reconnect();
    onResume?.();
  };

  if (isNative) {
    wsClient.start(true);
    const listeners = [
      Network.addListener('networkStatusChange', ({ connected }) =>
        connected ? handleOnline() : handleOffline(),
      ),
      App.addListener('appStateChange', ({ isActive }) => handleActive(isActive)),
    ];
    void Network.getStatus()
      .then(({ connected }) => store().setOnline(connected))
      .catch(() => undefined);
    return () => {
      listeners.forEach((l) => void l.then((h) => h.remove()));
      wsClient.stop();
    };
  }

  const isVisible = () => document.visibilityState !== 'hidden';
  wsClient.start(isVisible());
  const handleVisibility = () => handleActive(isVisible());
  // Closing the tab (or putting it in the back-forward cache) closes the socket
  // cleanly and hands the lead to another tab; coming back from the cache rejoins.
  const handlePageHide = () => wsClient.stop();
  const handlePageShow = (e: PageTransitionEvent) => {
    if (!e.persisted) return;
    wsClient.start(isVisible());
    onResume?.();
  };
  const stopTabListener = onTabMessage((msg) => {
    if (msg.type === 'watchlist.changed') onWatchlistChanged?.();
  });
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  window.addEventListener('pagehide', handlePageHide);
  window.addEventListener('pageshow', handlePageShow);
  document.addEventListener('visibilitychange', handleVisibility);
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
    window.removeEventListener('pagehide', handlePageHide);
    window.removeEventListener('pageshow', handlePageShow);
    document.removeEventListener('visibilitychange', handleVisibility);
    stopTabListener();
    wsClient.stop();
  };
}
