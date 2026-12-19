import { api, DEVICE_ID_HEADER, type ApiEndpoint } from '@trading/contracts';
import type { HttpRequest } from '@/core/transport';
import { setScenario, type ScenarioId } from './scenarios';
import { handleRequest } from './server';
import { DESIGN_DEVICE_ID, mockStorage } from './storage';

const headers = { [DEVICE_ID_HEADER]: DESIGN_DEVICE_ID };

function req(method: HttpRequest['method'], path: string, extra: Partial<HttpRequest> = {}) {
  return handleRequest({ method, path, headers, ...extra });
}

const CALLS: [ApiEndpoint, HttpRequest['method'], string, Partial<HttpRequest>?][] = [
  ['listStocks', 'GET', '/api/stocks'],
  ['listStocks', 'GET', '/api/stocks', { query: { q: 'app', tradable: 'true' } }],
  ['getStock', 'GET', '/api/stocks/NVDA'],
  ['getStock', 'GET', '/api/stocks/AMD'],
  ['getStockMetrics', 'GET', '/api/stocks/NVDA/metrics'],
  ['getStockMetrics', 'GET', '/api/stocks/SPY/metrics'],
  ['getStockHistory', 'GET', '/api/stocks/NVDA/history', { query: { range: '1D' } }],
  ['getStockHistory', 'GET', '/api/stocks/BRK.A/history', { query: { range: '5Y' } }],
  ['getMarketStatus', 'GET', '/api/market/status'],
  ['getWatchlist', 'GET', '/api/watchlist'],
  ['addWatchlistItem', 'PUT', '/api/watchlist/items/TSLA'],
  ['removeWatchlistItem', 'DELETE', '/api/watchlist/items/TSLA'],
  ['registerDevice', 'POST', '/api/devices', { body: { deviceName: 'Mac', platform: 'web' } }],
  ['listDevices', 'GET', '/api/devices'],
  ['linkDevice', 'POST', '/api/devices/link', { body: { deviceId: 'H2NW-5RTA' } }],
  ['unlinkDevice', 'DELETE', '/api/devices/H2NW-5RTA'],
];

const SCENARIOS: ScenarioId[] = [
  'default',
  'closed',
  'pre',
  'after',
  'empty-watchlist',
  'no-devices',
  'partial-metrics',
];

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  localStorage.clear();
  mockStorage.reset();
});
afterEach(() => {
  setScenario('default');
  vi.useRealTimers();
});

async function run(p: Promise<unknown>) {
  const out = p;
  await vi.runAllTimersAsync();
  return out as ReturnType<typeof handleRequest>;
}

describe('mock responses match their schema', () => {
  for (const scenario of SCENARIOS) {
    it(`every endpoint (${scenario})`, async () => {
      setScenario(scenario);
      for (const [name, method, path, extra] of CALLS) {
        const res = await run(req(method, path, extra));
        expect(res.status, `${name} ${path}`).toBe(200);
        expect(api[name].response.safeParse(res.body).success, `${name} ${path}`).toBe(true);
      }
    });
  }

  it('pages with a cursor until the end', async () => {
    let cursor: string | undefined;
    const seen = new Set<string>();
    do {
      const res = await run(
        req('GET', '/api/stocks', { query: { limit: '100', ...(cursor ? { cursor } : {}) } }),
      );
      const page = api.listStocks.response.parse(res.body);
      page.items.forEach((i) => seen.add(i.symbol));
      cursor = page.nextCursor ?? undefined;
    } while (cursor);
    expect(seen.size).toBeGreaterThan(250);
  });

  it('no history returns empty candles and a metrics error', async () => {
    setScenario('no-history');
    const h = await run(req('GET', '/api/stocks/NVDA/history', { query: { range: '1D' } }));
    expect(api.getStockHistory.response.parse(h.body).candles).toEqual([]);
    expect((await run(req('GET', '/api/stocks/NVDA/metrics'))).status).toBe(500);
  });

  it('invalid search query is 400', async () => {
    const res = await run(req('GET', '/api/stocks', { query: { q: 'a$b' } }));
    expect(res).toMatchObject({ status: 400, body: { code: 'INVALID_QUERY' } });
  });
});

const symbols = async (h: Record<string, string> = headers) =>
  api.getWatchlist.response
    .parse((await run(req('GET', '/api/watchlist', { headers: h }))).body)
    .items.map((i) => i.symbol);

async function register(deviceName: string) {
  const res = await run(
    req('POST', '/api/devices', { body: { deviceName, platform: 'web' }, headers: {} }),
  );
  return { [DEVICE_ID_HEADER]: api.registerDevice.response.parse(res.body).deviceId };
}

describe('link device', () => {
  it('400 for the own device ID', async () => {
    const res = await run(
      req('POST', '/api/devices/link', { body: { deviceId: DESIGN_DEVICE_ID } }),
    );
    expect(res).toMatchObject({ status: 400, body: { code: 'OWN_DEVICE_ID' } });
  });

  it('404 for an unknown device ID', async () => {
    const res = await run(req('POST', '/api/devices/link', { body: { deviceId: 'ZZZZ-0000' } }));
    expect(res).toMatchObject({ status: 404, body: { code: 'DEVICE_NOT_FOUND' } });
  });

  it('200 links a known device', async () => {
    const res = await run(req('POST', '/api/devices/link', { body: { deviceId: 'H2NW-5RTA' } }));
    expect(res.status).toBe(200);
    const body = api.linkDevice.response.parse(res.body);
    expect(body.linked.map((d) => d.deviceId)).toContain('H2NW-5RTA');
  });

  it("replaces the caller's watchlist with the target's and joins its devices", async () => {
    await register('iPhone'); // Takes the design ID and the design's list.
    expect(await symbols()).toEqual(['AAPL', 'NVDA', 'NFLX']);

    const res = await run(req('POST', '/api/devices/link', { body: { deviceId: 'H2NW-5RTA' } }));
    const body = api.linkDevice.response.parse(res.body);
    // The caller left the design list; only the Pixel shares its new one.
    expect(body.linked.map((d) => d.deviceId)).toEqual(['H2NW-5RTA']);
    expect(body.watchlistCount).toBe(3);
    expect(await symbols()).toEqual(['MSFT', 'AMZN', 'GOOGL']);

    // A change on one device shows on the other.
    await run(req('PUT', '/api/watchlist/items/TSLA'));
    expect(await symbols({ [DEVICE_ID_HEADER]: 'H2NW-5RTA' })).toContain('TSLA');
  });

  it("deletes the caller's old watchlist only when no other device uses it", async () => {
    const phone = await register('iPhone'); // Design ID, shares the design list.
    const fresh = await register('Mac'); // Its own new empty list.
    const freshList = () =>
      mockStorage.getState().devices.find((d) => d.deviceId === fresh[DEVICE_ID_HEADER])!
        .watchlistId;
    const oldFreshList = freshList();

    await run(
      req('POST', '/api/devices/link', { body: { deviceId: 'H2NW-5RTA' }, headers: fresh }),
    );
    expect(mockStorage.getState().watchlists[oldFreshList]).toBeUndefined();

    // The design device leaves its list, but the iPad and Web browser still use it.
    await run(
      req('POST', '/api/devices/link', { body: { deviceId: 'H2NW-5RTA' }, headers: phone }),
    );
    expect(await symbols({ [DEVICE_ID_HEADER]: 'B41M-X8TE' })).toEqual(['AAPL', 'NVDA', 'NFLX']);
  });

  it('linking a device that already shares the list changes nothing', async () => {
    const res = await run(req('POST', '/api/devices/link', { body: { deviceId: 'B41M-X8TE' } }));
    const body = api.linkDevice.response.parse(res.body);
    expect(body.linked.map((d) => d.deviceId)).toEqual(['B41M-X8TE', 'Q9ZP-30LC']);
    expect(await symbols()).toEqual(['AAPL', 'NVDA', 'NFLX']);
  });
});

describe('unlink device', () => {
  it('moves the device to a new empty watchlist', async () => {
    const res = await run(req('DELETE', '/api/devices/B41M-X8TE'));
    const body = api.unlinkDevice.response.parse(res.body);
    expect(body.linked.map((d) => d.deviceId)).toEqual(['Q9ZP-30LC']);
    expect(await symbols({ [DEVICE_ID_HEADER]: 'B41M-X8TE' })).toEqual([]);
    expect(await symbols()).toEqual(['AAPL', 'NVDA', 'NFLX']);
  });

  it('404 for a device that does not share the watchlist', async () => {
    const res = await run(req('DELETE', '/api/devices/H2NW-5RTA'));
    expect(res).toMatchObject({ status: 404, body: { code: 'DEVICE_NOT_FOUND' } });
  });
});
