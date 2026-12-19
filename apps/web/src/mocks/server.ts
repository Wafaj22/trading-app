import {
  api,
  DEVICE_ID_HEADER,
  LinkDeviceRequest,
  RegisterDeviceRequest,
  TimeRange,
  type ApiEndpoint,
  type Device,
  type DevicesResponse,
  type StockListItem,
} from '@trading/contracts';
import type { HttpRequest, HttpResponse } from '@/core/transport';
import { findStock, getHistory, getMetrics, getPrice, marketStatus, STOCKS } from './data';
import { getScenario, type FailingEndpoint } from './scenarios';
import { DESIGN_DEVICE_ID, mockStorage } from './storage';

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;
/** Same rule as the search sheet: letters, digits and a few punctuation marks. */
const VALID_QUERY = /^[a-z0-9 .,&'-]*$/i;

type Params = Record<string, string>;
type Handler = (req: HttpRequest, params: Params) => HttpResponse;

class MockHttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}

/** Every success body is parsed with the endpoint's Zod schema before it is returned. */
function ok<K extends ApiEndpoint>(name: K, body: unknown): HttpResponse {
  return { status: 200, body: api[name].response.parse(body) };
}

function toItem(symbol: string): StockListItem | null {
  const stock = findStock(symbol);
  return stock ? { ...stock, price: getPrice(stock.symbol) } : null;
}

function boolParam(value: string | undefined): boolean | undefined {
  return value === 'true' ? true : value === 'false' ? false : undefined;
}

// ---- Handlers ----

const listStocks: Handler = ({ query = {} }) => {
  const q = (query.q ?? '').trim();
  if (!VALID_QUERY.test(q)) throw new MockHttpError(400, 'INVALID_QUERY');
  const limit = Math.min(MAX_LIMIT, Number(query.limit) || DEFAULT_LIMIT);
  const offset = Number(query.cursor) || 0;
  const flags = (['tradable', 'fractionable', 'shortable', 'marginable'] as const).flatMap((k) => {
    const v = boolParam(query[k]);
    return v === undefined ? [] : [[k, v] as const];
  });
  const upper = q.toUpperCase();
  const lower = q.toLowerCase();
  let matches = STOCKS.filter(
    (s) =>
      (!query.exchange || s.exchange === query.exchange) &&
      flags.every(([k, v]) => s[k] === v) &&
      (!q || s.symbol.startsWith(upper) || s.name.toLowerCase().includes(lower)),
  );
  if (q) {
    // Symbol matches first, exact match on top.
    const rank = (sym: string) => (sym === upper ? 0 : sym.startsWith(upper) ? 1 : 2);
    matches = [...matches].sort((a, b) => rank(a.symbol) - rank(b.symbol));
  }
  const page = matches.slice(offset, offset + limit);
  const hasMore = offset + limit < matches.length;
  return ok('listStocks', {
    items: page.map((s) => toItem(s.symbol)),
    nextCursor: hasMore ? String(offset + limit) : null,
    hasMore,
  });
};

function requireStock(symbol: string | undefined) {
  const stock = symbol ? findStock(symbol) : undefined;
  if (!stock) throw new MockHttpError(404, 'NOT_FOUND');
  return stock;
}

const getStock: Handler = (_, { symbol }) => {
  const stock = requireStock(symbol);
  return ok('getStock', { stock, price: getPrice(stock.symbol) });
};

const getStockMetrics: Handler = (_, { symbol }) => {
  const stock = requireStock(symbol);
  return ok('getStockMetrics', getMetrics(stock.symbol, getScenario().partialMetrics));
};

const getStockHistory: Handler = ({ query = {} }, { symbol }) => {
  const range = TimeRange.safeParse(query.range);
  if (!range.success) throw new MockHttpError(400, 'INVALID_RANGE');
  const stock = requireStock(symbol);
  return ok('getStockHistory', getHistory(stock.symbol, range.data, getScenario().noHistory));
};

function watchlistBody(symbols: string[]) {
  return { items: symbols.flatMap((s) => toItem(s) ?? []), updatedAt: Date.now() };
}

function currentWatchlist(): string[] {
  return getScenario().emptyWatchlist ? [] : mockStorage.getWatchlist();
}

const getWatchlist: Handler = () => ok('getWatchlist', watchlistBody(currentWatchlist()));

const addWatchlistItem: Handler = (_, { symbol }) => {
  const stock = requireStock(symbol);
  const list = currentWatchlist();
  const next = list.includes(stock.symbol) ? list : [...list, stock.symbol];
  mockStorage.setWatchlist(next);
  return ok('addWatchlistItem', watchlistBody(next));
};

const removeWatchlistItem: Handler = (_, { symbol }) => {
  const next = currentWatchlist().filter((s) => s !== symbol?.toUpperCase());
  mockStorage.setWatchlist(next);
  return ok('removeWatchlistItem', watchlistBody(next));
};

function randomDeviceId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]);
  return `${pick().join('')}-${pick().join('')}`;
}

const registerDevice: Handler = ({ body }) => {
  const parsed = RegisterDeviceRequest.safeParse(body);
  if (!parsed.success) throw new MockHttpError(400, 'INVALID_BODY');
  const state = mockStorage.getDevices();
  const taken = new Set(state.devices.map((d) => d.deviceId));
  let deviceId = DESIGN_DEVICE_ID;
  while (taken.has(deviceId)) deviceId = randomDeviceId();
  state.devices.push({ deviceId, ...parsed.data, createdAt: Date.now() });
  mockStorage.setDevices(state);
  return ok('registerDevice', { deviceId });
};

function thisDevice(req: HttpRequest): Device {
  const id = req.headers[DEVICE_ID_HEADER];
  const state = mockStorage.getDevices();
  const found = state.devices.find((d) => d.deviceId === id);
  if (found) return found;
  // Unknown or missing header: answer as the design's device.
  return {
    deviceId: DESIGN_DEVICE_ID,
    deviceName: 'iPhone',
    platform: 'ios',
    createdAt: Date.now(),
  };
}

function devicesBody(req: HttpRequest): DevicesResponse {
  const self = thisDevice(req);
  const state = mockStorage.getDevices();
  const linked = getScenario().noLinkedDevices
    ? []
    : state.devices.filter(
        (d) => state.linked.includes(d.deviceId) && d.deviceId !== self.deviceId,
      );
  return { thisDevice: self, linked, watchlistCount: currentWatchlist().length };
}

const listDevices: Handler = (req) => ok('listDevices', devicesBody(req));

const linkDevice: Handler = (req) => {
  const parsed = LinkDeviceRequest.safeParse(req.body);
  if (!parsed.success) throw new MockHttpError(400, 'INVALID_BODY');
  const { deviceId } = parsed.data;
  if (deviceId === thisDevice(req).deviceId) throw new MockHttpError(400, 'OWN_DEVICE_ID');
  const state = mockStorage.getDevices();
  if (!state.devices.some((d) => d.deviceId === deviceId)) {
    throw new MockHttpError(404, 'DEVICE_NOT_FOUND');
  }
  if (!state.linked.includes(deviceId)) state.linked.push(deviceId);
  mockStorage.setDevices(state);
  return ok('linkDevice', devicesBody(req));
};

const unlinkDevice: Handler = (req, { deviceId }) => {
  const state = mockStorage.getDevices();
  if (!deviceId || !state.linked.includes(deviceId))
    throw new MockHttpError(404, 'DEVICE_NOT_FOUND');
  state.linked = state.linked.filter((id) => id !== deviceId);
  mockStorage.setDevices(state);
  return ok('unlinkDevice', devicesBody(req));
};

const getMarketStatus: Handler = () => ok('getMarketStatus', marketStatus(getScenario().phase));

const HANDLERS: Record<ApiEndpoint, Handler> = {
  listStocks,
  getStock,
  getStockMetrics,
  getStockHistory,
  getMarketStatus,
  getWatchlist,
  addWatchlistItem,
  removeWatchlistItem,
  registerDevice,
  listDevices,
  linkDevice,
  unlinkDevice,
};

// ---- Routing ----

function match(pattern: string, path: string): Params | null {
  const p = pattern.split('/');
  const s = path.split('/');
  if (p.length !== s.length) return null;
  const params: Params = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i]!.startsWith(':')) params[p[i]!.slice(1)] = decodeURIComponent(s[i]!);
    else if (p[i] !== s[i]) return null;
  }
  return params;
}

function route(req: HttpRequest): { name: ApiEndpoint; params: Params } | null {
  for (const name of Object.keys(api) as ApiEndpoint[]) {
    const endpoint = api[name];
    if (endpoint.method !== req.method) continue;
    const params = match(endpoint.path, req.path);
    if (params) return { name, params };
  }
  return null;
}

function error(status: number, code: string): HttpResponse {
  return { status, body: { code, message: code } };
}

const FAILABLE: readonly string[] = [
  'listStocks',
  'getStock',
  'getStockMetrics',
  'getStockHistory',
] satisfies FailingEndpoint[];

/** Answers a request like the real API, after the scenario's latency. */
export async function handleRequest(req: HttpRequest): Promise<HttpResponse> {
  const scenario = getScenario();
  if (scenario.latencyMs > 0) await new Promise((r) => setTimeout(r, scenario.latencyMs));
  const found = route(req);
  if (!found) return error(404, 'NOT_FOUND');
  if (FAILABLE.includes(found.name) && scenario.failing.includes(found.name as FailingEndpoint)) {
    return error(500, 'MOCK_ERROR');
  }
  try {
    return HANDLERS[found.name](req, found.params);
  } catch (e) {
    if (e instanceof MockHttpError) return error(e.status, e.code);
    throw e;
  }
}
