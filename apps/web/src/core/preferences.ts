import { Preferences } from '@capacitor/preferences';

/**
 * Small key-value store for device settings, backed by Capacitor Preferences
 * (native storage on iOS/Android, localStorage on the web).
 * Reads are synchronous from a cache filled by `preferences.ready()`.
 */
type PreferenceKey = 'deviceId' | 'mockDeviceId';

const KEYS: readonly PreferenceKey[] = ['deviceId', 'mockDeviceId'];
/** Key prefix used before Capacitor Preferences (plain localStorage). */
const LEGACY_PREFIX = 'trading:';

const cache = new Map<PreferenceKey, string>();
let loading: Promise<void> | null = null;

function readLegacy(key: PreferenceKey): string | null {
  try {
    const value = localStorage.getItem(LEGACY_PREFIX + key);
    if (value !== null) localStorage.removeItem(LEGACY_PREFIX + key);
    return value;
  } catch {
    return null;
  }
}

async function load(): Promise<void> {
  await Promise.all(
    KEYS.map(async (key) => {
      try {
        const { value } = await Preferences.get({ key });
        if (value !== null) {
          cache.set(key, value);
          return;
        }
        const legacy = readLegacy(key);
        if (legacy !== null) {
          cache.set(key, legacy);
          await Preferences.set({ key, value: legacy });
        }
      } catch {
        // Storage unavailable; keep going without persistence.
      }
    }),
  );
}

export const preferences = {
  /** Resolves once stored values are loaded; call before the first `get`. */
  ready(): Promise<void> {
    loading ??= load();
    return loading;
  },
  get(key: PreferenceKey): string | null {
    return cache.get(key) ?? null;
  },
  set(key: PreferenceKey, value: string): void {
    cache.set(key, value);
    void Preferences.set({ key, value }).catch(() => undefined);
  },
  remove(key: PreferenceKey): void {
    cache.delete(key);
    void Preferences.remove({ key }).catch(() => undefined);
  },
};
