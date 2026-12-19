import { App } from '@capacitor/app';
import { Network } from '@capacitor/network';
import { usePriceStore } from '@/stores/price-store';
import { ensureDeviceId } from './api-client';
import { isNative } from './native';
import { wsClient } from './ws-client';

/** The socket closes only if the app stays hidden this long. */
const HIDDEN_GRACE_MS = 10_000;

/**
 * Starts the app: device ID, socket, online and visibility listeners.
 * `onResume` runs when the app comes back (visible or online), e.g. to refetch queries.
 * Native: Capacitor Network and App state; web: window and document events.
 */
export function startLifecycle({ onResume }: { onResume?: () => void } = {}): () => void {
  const store = usePriceStore.getState;
  void ensureDeviceId();
  wsClient.start();

  const handleOnline = () => {
    store().setOnline(true);
    wsClient.reconnect();
    onResume?.();
  };
  const handleOffline = () => store().setOnline(false);
  let hiddenTimer: ReturnType<typeof setTimeout> | null = null;
  const clearHiddenTimer = () => {
    if (hiddenTimer) clearTimeout(hiddenTimer);
    hiddenTimer = null;
  };
  const handleActive = (active: boolean) => {
    if (!active) {
      clearHiddenTimer();
      hiddenTimer = setTimeout(() => {
        hiddenTimer = null;
        wsClient.stop();
      }, HIDDEN_GRACE_MS);
    } else {
      clearHiddenTimer();
      wsClient.start();
      onResume?.();
    }
  };

  if (isNative) {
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
      clearHiddenTimer();
      wsClient.stop();
    };
  }

  const handleVisibility = () => handleActive(document.visibilityState !== 'hidden');
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  document.addEventListener('visibilitychange', handleVisibility);
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
    document.removeEventListener('visibilitychange', handleVisibility);
    clearHiddenTimer();
    wsClient.stop();
  };
}
