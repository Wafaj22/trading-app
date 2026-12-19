import { DEVICE_ID_HEADER } from '@trading/contracts';
import type { HttpRequest, HttpResponse } from './transport';

const store = new Map<string, string>();

vi.mock('./preferences', () => ({
  preferences: {
    ready: () => Promise.resolve(),
    get: (key: string) => store.get(key) ?? null,
    set: (key: string, value: string) => void store.set(key, value),
    remove: (key: string) => void store.delete(key),
  },
}));

const DEVICE_ID = 'AB12-CD34';

/** Fake HTTP transport: registration waits until the test calls `finishRegister`. */
function setupTransport() {
  const requests: HttpRequest[] = [];
  let finishRegister: (res: HttpResponse) => void = () => undefined;
  const request = vi.fn((req: HttpRequest): Promise<HttpResponse> => {
    requests.push(req);
    if (req.path === '/api/devices' && req.method === 'POST') {
      return new Promise((resolve) => (finishRegister = resolve));
    }
    return Promise.resolve({ status: 200, body: { items: [], updatedAt: 1 } });
  });
  return {
    requests,
    transport: { http: { request }, socket: { connect: vi.fn() } },
    finishRegister: (res: HttpResponse = { status: 200, body: { deviceId: DEVICE_ID } }) =>
      finishRegister(res),
  };
}

async function load() {
  vi.resetModules();
  const fake = setupTransport();
  const { setTransport } = await import('./transport');
  setTransport(fake.transport);
  const client = await import('./api-client');
  return { ...fake, ...client };
}

const flush = () => new Promise((r) => setTimeout(r, 0));
const registers = (requests: HttpRequest[]) =>
  requests.filter((r) => r.method === 'POST' && r.path === '/api/devices');

beforeEach(() => store.clear());

describe('ensureDeviceId', () => {
  it('registers once when called twice at the same time', async () => {
    const { ensureDeviceId, requests, finishRegister } = await load();
    const a = ensureDeviceId();
    const b = ensureDeviceId();
    await flush();
    finishRegister();
    await expect(Promise.all([a, b])).resolves.toEqual([DEVICE_ID, DEVICE_ID]);
    expect(registers(requests)).toHaveLength(1);
    await expect(ensureDeviceId()).resolves.toBe(DEVICE_ID);
    expect(registers(requests)).toHaveLength(1);
  });

  it('tries again after a failed registration', async () => {
    const { ensureDeviceId, requests, finishRegister } = await load();
    const first = ensureDeviceId();
    await flush();
    finishRegister({ status: 500, body: null });
    await expect(first).resolves.toBeNull();

    const second = ensureDeviceId();
    await flush();
    finishRegister();
    await expect(second).resolves.toBe(DEVICE_ID);
    expect(registers(requests)).toHaveLength(2);
  });
});

describe('apiRequest', () => {
  it('starts the watchlist request only after registration, with the new ID', async () => {
    const { apiRequest, requests, finishRegister } = await load();
    const watchlist = apiRequest('getWatchlist');
    await flush();
    expect(requests.map((r) => r.path)).toEqual(['/api/devices']);

    finishRegister();
    await watchlist;
    expect(requests.map((r) => r.path)).toEqual(['/api/devices', '/api/watchlist']);
    expect(requests[1]!.headers[DEVICE_ID_HEADER]).toBe(DEVICE_ID);
  });

  it('does not wait for registration on endpoints without a device ID', async () => {
    const { apiRequest, requests } = await load();
    await apiRequest('getMarketStatus').catch(() => undefined);
    expect(registers(requests)).toHaveLength(0);
  });
});
