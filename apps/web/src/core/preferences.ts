/** Small key-value store for device settings. localStorage now; Capacitor Preferences in step 9. */
type PreferenceKey = 'deviceId';

const PREFIX = 'trading:';

export const preferences = {
  get(key: PreferenceKey): string | null {
    try {
      return localStorage.getItem(PREFIX + key);
    } catch {
      return null;
    }
  },
  set(key: PreferenceKey, value: string): void {
    try {
      localStorage.setItem(PREFIX + key, value);
    } catch {
      // Storage unavailable (private mode); keep going without persistence.
    }
  },
  remove(key: PreferenceKey): void {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      // Ignore.
    }
  },
};
