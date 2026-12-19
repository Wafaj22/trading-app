import type { Device } from '@trading/contracts';

/** localStorage-backed state for the mock server: watchlist and devices. */
const KEYS = { watchlist: 'trading:mock:watchlist', devices: 'trading:mock:devices' } as const;

const DEFAULT_WATCHLIST = ['AAPL', 'NVDA', 'NFLX'];

/** IDs from the Profile artboard; "this device" is the first one registered. */
export const DESIGN_DEVICE_ID = '7F3K-92QD';

const DEFAULT_DEVICES: Device[] = [
  { deviceId: 'B41M-X8TE', deviceName: 'iPad', platform: 'ios', createdAt: Date.UTC(2026, 11, 16) },
  {
    deviceId: 'Q9ZP-30LC',
    deviceName: 'Web browser',
    platform: 'web',
    createdAt: Date.UTC(2026, 11, 9),
  },
  {
    deviceId: 'H2NW-5RTA',
    deviceName: 'Pixel',
    platform: 'android',
    createdAt: Date.UTC(2026, 11, 2),
  },
];
const DEFAULT_LINKED = ['B41M-X8TE', 'Q9ZP-30LC'];

type DeviceState = { devices: Device[]; linked: string[] };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore.
  }
}

export const mockStorage = {
  getWatchlist: (): string[] => read(KEYS.watchlist, DEFAULT_WATCHLIST),
  setWatchlist: (symbols: string[]) => write(KEYS.watchlist, symbols),
  getDevices: (): DeviceState =>
    read(KEYS.devices, { devices: DEFAULT_DEVICES, linked: DEFAULT_LINKED }),
  setDevices: (state: DeviceState) => write(KEYS.devices, state),
  reset: () => Object.values(KEYS).forEach((k) => localStorage.removeItem(k)),
};
