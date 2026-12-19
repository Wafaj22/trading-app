import type { Device } from '@trading/contracts';

/**
 * localStorage-backed state for the mock server, shaped like the backend's tables:
 * each device points at one watchlist; linked devices point at the same one.
 */
const KEY = 'trading:mock:state:v2';
/** Keys from the previous shape (one global watchlist plus a `linked` list). */
const LEGACY_KEYS = ['trading:mock:watchlist', 'trading:mock:devices'];

/** IDs from the Profile artboard; "this device" is the first one registered. */
export const DESIGN_DEVICE_ID = '7F3K-92QD';

/** The watchlist this device, the iPad and the Web browser share in the design. */
export const DESIGN_WATCHLIST_ID = 'w-design';

export type MockDevice = Device & { watchlistId: string };
export type MockState = { devices: MockDevice[]; watchlists: Record<string, string[]> };

function defaultState(): MockState {
  return {
    devices: [
      {
        deviceId: 'B41M-X8TE',
        deviceName: 'iPad',
        platform: 'ios',
        createdAt: Date.UTC(2026, 11, 16),
        watchlistId: DESIGN_WATCHLIST_ID,
      },
      {
        deviceId: 'Q9ZP-30LC',
        deviceName: 'Web browser',
        platform: 'web',
        createdAt: Date.UTC(2026, 11, 9),
        watchlistId: DESIGN_WATCHLIST_ID,
      },
      {
        deviceId: 'H2NW-5RTA',
        deviceName: 'Pixel',
        platform: 'android',
        createdAt: Date.UTC(2026, 11, 2),
        watchlistId: 'w-pixel',
      },
    ],
    watchlists: {
      [DESIGN_WATCHLIST_ID]: ['AAPL', 'NVDA', 'NFLX'],
      'w-pixel': ['MSFT', 'AMZN', 'GOOGL'],
    },
  };
}

function read(): MockState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as MockState) : defaultState();
  } catch {
    return defaultState();
  }
}

function write(state: MockState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Ignore.
  }
}

export const mockStorage = {
  getState: read,
  setState: write,
  reset: () => [KEY, ...LEGACY_KEYS].forEach((k) => localStorage.removeItem(k)),
};
