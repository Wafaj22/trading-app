import { usePriceStore } from '@/stores/price-store';
import { apiRequest } from './api-client';
import { deviceNameFromUserAgent } from './device-name';
import { preferences } from './preferences';
import { wsClient } from './ws-client';

/** Registers this device once and keeps its ID in preferences. */
export async function ensureDeviceId(): Promise<string | null> {
  const existing = preferences.get('deviceId');
  if (existing) return existing;
  try {
    const { deviceId } = await apiRequest('registerDevice', {
      body: { deviceName: deviceNameFromUserAgent(navigator.userAgent), platform: 'web' },
    });
    preferences.set('deviceId', deviceId);
    return deviceId;
  } catch {
    return null;
  }
}

/**
 * Starts the app: device ID, socket, online and visibility listeners.
 * `onResume` runs when the app comes back (visible or online), e.g. to refetch queries.
 */
/** The socket closes only if the app stays hidden this long. */
const HIDDEN_GRACE_MS = 10_000;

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
  const handleVisibility = () => {
    if (document.visibilityState === 'hidden') {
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
