import { z } from 'zod';
import { ApiError } from './common';
import { HistoryResponse, TimeRange } from './charts';
import {
  DevicesResponse,
  LinkDeviceRequest,
  RegisterDeviceRequest,
  RegisterDeviceResponse,
} from './devices';
import { MarketStatus } from './market';
import { StockDetails, StockMetrics } from './stock-detail';
import { StockPage, StockQuery } from './stocks';
import { WatchlistResponse } from './watchlist';

/** Every request sends this header. */
export const DEVICE_ID_HEADER = 'X-Device-Id';

type Endpoint = {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  query?: z.ZodType;
  body?: z.ZodType;
  response: z.ZodType;
  /** Error code(s) per HTTP status. */
  errors: Record<number, string | readonly string[]>;
};

export const api = {
  listStocks: {
    method: 'GET',
    path: '/api/stocks',
    query: StockQuery,
    response: StockPage,
    errors: { 400: 'INVALID_QUERY', 502: 'UPSTREAM_ERROR' },
  },
  getStock: {
    method: 'GET',
    path: '/api/stocks/:symbol',
    response: StockDetails,
    errors: { 404: 'NOT_FOUND', 502: 'UPSTREAM_ERROR' },
  },
  getStockMetrics: {
    method: 'GET',
    path: '/api/stocks/:symbol/metrics',
    response: StockMetrics,
    errors: { 404: 'NOT_FOUND', 502: 'UPSTREAM_ERROR' },
  },
  getStockHistory: {
    method: 'GET',
    path: '/api/stocks/:symbol/history',
    query: z.object({ range: TimeRange }),
    response: HistoryResponse,
    errors: { 400: 'INVALID_RANGE', 404: 'NOT_FOUND', 502: 'UPSTREAM_ERROR' },
  },
  getMarketStatus: {
    method: 'GET',
    path: '/api/market/status',
    response: MarketStatus,
    errors: { 502: 'UPSTREAM_ERROR' },
  },
  getWatchlist: {
    method: 'GET',
    path: '/api/watchlist',
    response: WatchlistResponse,
    errors: {},
  },
  addWatchlistItem: {
    method: 'PUT',
    path: '/api/watchlist/items/:symbol',
    response: WatchlistResponse,
    errors: { 400: 'INVALID_BODY', 404: 'NOT_FOUND' },
  },
  removeWatchlistItem: {
    method: 'DELETE',
    path: '/api/watchlist/items/:symbol',
    response: WatchlistResponse,
    errors: { 400: 'INVALID_BODY' },
  },
  registerDevice: {
    method: 'POST',
    path: '/api/devices',
    body: RegisterDeviceRequest,
    response: RegisterDeviceResponse,
    errors: { 400: 'INVALID_BODY' },
  },
  listDevices: {
    method: 'GET',
    path: '/api/devices',
    response: DevicesResponse,
    errors: { 400: 'INVALID_BODY' },
  },
  linkDevice: {
    method: 'POST',
    path: '/api/devices/link',
    body: LinkDeviceRequest,
    response: DevicesResponse,
    errors: {
      400: ['INVALID_BODY', 'OWN_DEVICE_ID'],
      404: 'DEVICE_NOT_FOUND',
      429: 'TOO_MANY_ATTEMPTS',
    },
  },
  unlinkDevice: {
    method: 'DELETE',
    path: '/api/devices/:deviceId',
    response: DevicesResponse,
    errors: { 400: 'INVALID_BODY', 404: 'DEVICE_NOT_FOUND' },
  },
} as const satisfies Record<string, Endpoint>;

export type ApiEndpoint = keyof typeof api;
export { ApiError };
