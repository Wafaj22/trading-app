import {
  api,
  DEVICE_ID_HEADER,
  isValidSearchQuery,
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
import {
  DESIGN_DEVICE_ID,
  DESIGN_WATCHLIST_ID,
  mockStorage,
  type MockDevice,
  type MockState,
} from './storage';

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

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
  if (!isValidSearchQuery(q)) throw new MockHttpError(400, 'INVALID_QUERY');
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

// ---- Devices and watchlists ----
// Like the backend: each device points at one watchlist; linking moves the caller to
// the target's list, unlinking moves the target to a new empty list.

function randomId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]);
  return `${pick().join('')}-${pick().join('')}`;
}

/** A new empty watchlist in `state`; returns its ID. */
function newWatchlist(state: MockState): string {
  let id = `w-${randomId()}`;
  while (state.watchlists[id]) id = `w-${randomId()}`;
  state.watchlists[id] = [];
  return id;
}

/** Deletes a watchlist that no device uses any more. */
function dropIfUnused(state: MockState, watchlistId: string): void {
  if (!state.devices.some((d) => d.watchlistId === watchlistId)) {
    delete state.watchlists[watchlistId];
  }
}

/**
 * The calling device, from the header. An unknown or missing header answers as the
 * design's device, which is added to `state` (saved only if the handler writes it).
 */
function caller(state: MockState, req: HttpRequest): MockDevice {
  const id = req.headers[DEVICE_ID_HEADER];
  const found =
    state.devices.find((d) => d.deviceId === id) ??
    state.devices.find((d) => d.deviceId === DESIGN_DEVICE_ID);
  if (found) return found;
  const design: MockDevice = {
    deviceId: DESIGN_DEVICE_ID,
    deviceName: 'iPhone',
    platform: 'ios',
    createdAt: Date.now(),
    watchlistId: DESIGN_WATCHLIST_ID,
  };
  state.devices.push(design);
  state.watchlists[DESIGN_WATCHLIST_ID] ??= [];
  return design;
}

function toDevice({ deviceId, deviceName, platform, createdAt }: MockDevice): Device {
  return { deviceId, deviceName, platform, createdAt };
}

function callerWatchlist(state: MockState, self: MockDevice): string[] {
  return getScenario().emptyWatchlist ? [] : (state.watchlists[self.watchlistId] ?? []);
}

function watchlistBody(symbols: string[]) {
  return { items: symbols.flatMap((s) => toItem(s) ?? []), updatedAt: Date.now() };
}

const getWatchlist: Handler = (req) => {
  const state = mockStorage.getState();
  return ok('getWatchlist', watchlistBody(callerWatchlist(state, caller(state, req))));
};

function setCallerWatchlist(req: HttpRequest, update: (list: string[]) => string[]): string[] {
  const state = mockStorage.getState();
  const self = caller(state, req);
  const next = update(callerWatchlist(state, self));
  state.watchlists[self.watchlistId] = next;
  mockStorage.setState(state);
  return next;
}

const addWatchlistItem: Handler = (req, { symbol }) => {
  const stock = requireStock(symbol);
  const next = setCallerWatchlist(req, (list) =>
    list.includes(stock.symbol) ? list : [...list, stock.symbol],
  );
  return ok('addWatchlistItem', watchlistBody(next));
};

const removeWatchlistItem: Handler = (req, { symbol }) => {
  const next = setCallerWatchlist(req, (list) => list.filter((s) => s !== symbol?.toUpperCase()));
  return ok('removeWatchlistItem', watchlistBody(next));
};

const registerDevice: Handler = ({ body }) => {
  const parsed = RegisterDeviceRequest.safeParse(body);
  if (!parsed.success) throw new MockHttpError(400, 'INVALID_BODY');
  const state = mockStorage.getState();
  const taken = new Set(state.devices.map((d) => d.deviceId));
  // The first registration becomes the design's device and joins the design's list;
  // later ones get a new empty list, like the backend.
  const deviceId = taken.has(DESIGN_DEVICE_ID) ? randomFreeId(taken) : DESIGN_DEVICE_ID;
  const watchlistId =
    deviceId === DESIGN_DEVICE_ID && state.watchlists[DESIGN_WATCHLIST_ID]
      ? DESIGN_WATCHLIST_ID
      : newWatchlist(state);
  state.devices.push({ deviceId, ...parsed.data, createdAt: Date.now(), watchlistId });
  mockStorage.setState(state);
  return ok('registerDevice', { deviceId });
};

function randomFreeId(taken: ReadonlySet<string>): string {
  let id = randomId();
  while (taken.has(id)) id = randomId();
  return id;
}

function devicesBody(state: MockState, self: MockDevice): DevicesResponse {
  const linked = getScenario().noLinkedDevices
    ? []
    : state.devices.filter(
        (d) => d.watchlistId === self.watchlistId && d.deviceId !== self.deviceId,
      );
  return {
    thisDevice: toDevice(self),
    linked: linked.map(toDevice),
    watchlistCount: callerWatchlist(state, self).length,
  };
}

const listDevices: Handler = (req) => {
  const state = mockStorage.getState();
  return ok('listDevices', devicesBody(state, caller(state, req)));
};

const linkDevice: Handler = (req) => {
  const parsed = LinkDeviceRequest.safeParse(req.body);
  if (!parsed.success) throw new MockHttpError(400, 'INVALID_BODY');
  const state = mockStorage.getState();
  const self = caller(state, req);
  const { deviceId } = parsed.data;
  if (deviceId === self.deviceId) throw new MockHttpError(400, 'OWN_DEVICE_ID');
  const target = state.devices.find((d) => d.deviceId === deviceId);
  if (!target) throw new MockHttpError(404, 'DEVICE_NOT_FOUND');
  if (target.watchlistId !== self.watchlistId) {
    const old = self.watchlistId;
    self.watchlistId = target.watchlistId;
    dropIfUnused(state, old);
    mockStorage.setState(state);
  }
  return ok('linkDevice', devicesBody(state, self));
};

const unlinkDevice: Handler = (req, { deviceId }) => {
  const state = mockStorage.getState();
  const self = caller(state, req);
  const target = state.devices.find(
    (d) =>
      d.deviceId === deviceId && d.deviceId !== self.deviceId && d.watchlistId === self.watchlistId,
  );
  if (!target) throw new MockHttpError(404, 'DEVICE_NOT_FOUND');
  target.watchlistId = newWatchlist(state);
  mockStorage.setState(state);
  return ok('unlinkDevice', devicesBody(state, self));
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
