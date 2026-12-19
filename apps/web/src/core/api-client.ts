import { api, ApiError, DEVICE_ID_HEADER, type ApiEndpoint } from '@trading/contracts';
import type { z } from 'zod';
import { deviceNameFromUserAgent, nativeDeviceName } from './device-name';
import { env } from './env';
import { isNative, platform } from './native';
import { preferences } from './preferences';
import { getTransport } from './transport';

type Endpoints = typeof api;
type PathParams<P extends string> = P extends `${string}:${infer Name}/${infer Rest}`
  ? Name | PathParams<`/${Rest}`>
  : P extends `${string}:${infer Name}`
    ? Name
    : never;

type Options<K extends ApiEndpoint> = (PathParams<Endpoints[K]['path']> extends never
  ? { params?: undefined }
  : { params: Record<PathParams<Endpoints[K]['path']>, string> }) &
  (Endpoints[K] extends { query: infer Q extends z.ZodType } ? { query?: z.input<Q> } : unknown) &
  (Endpoints[K] extends { body: infer B extends z.ZodType } ? { body: z.input<B> } : unknown);

export type ApiResponse<K extends ApiEndpoint> = z.infer<Endpoints[K]['response']>;

export class ApiClientError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

function toQuery(query: object | undefined): Record<string, string> | undefined {
  if (!query) return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null) out[k] = String(v);
  return out;
}

/** Endpoints that send `X-Device-Id`; they wait for this device's registration. */
const DEVICE_ENDPOINTS: ReadonlySet<ApiEndpoint> = new Set<ApiEndpoint>([
  'getWatchlist',
  'addWatchlistItem',
  'removeWatchlistItem',
  'listDevices',
  'linkDevice',
  'unlinkDevice',
]);

let registering: Promise<string | null> | null = null;

/**
 * Registers this device once and keeps its ID in preferences. Every caller shares one
 * in-flight registration; after a failure the next call tries again.
 */
export function ensureDeviceId(): Promise<string | null> {
  registering ??= registerOnce().then((id) => {
    if (id === null) registering = null;
    return id;
  });
  return registering;
}

/** Mock and real API devices are kept apart, so a mock ID never reaches the real API. */
const ID_KEY = env.dataSource === 'mock' ? 'mockDeviceId' : 'deviceId';
/** The mock's first device ID; builds before this split saved it under `deviceId`. */
const LEGACY_MOCK_ID = '7F3K-92QD';

/** The saved ID for this data source; a mock ID left in API mode counts as none. */
function savedDeviceId(): string | null {
  const id = preferences.get(ID_KEY);
  return ID_KEY === 'deviceId' && id === LEGACY_MOCK_ID ? null : id;
}

async function registerOnce(): Promise<string | null> {
  await preferences.ready();
  const existing = savedDeviceId();
  if (existing) return existing;
  try {
    const { deviceId } = await send('registerDevice', {
      body: {
        deviceName: isNative
          ? nativeDeviceName(navigator.userAgent)
          : deviceNameFromUserAgent(navigator.userAgent),
        platform,
      },
    });
    preferences.set(ID_KEY, deviceId);
    return deviceId;
  } catch {
    return null;
  }
}

/**
 * Typed call to an endpoint from `packages/contracts`; validates the response.
 * Device endpoints wait for registration first, so they always carry the device ID.
 */
export async function apiRequest<K extends ApiEndpoint>(
  name: K,
  ...[options]: PathParams<Endpoints[K]['path']> extends never
    ? Endpoints[K] extends { body: z.ZodType }
      ? [Options<K>]
      : [Options<K>?]
    : [Options<K>]
): Promise<ApiResponse<K>> {
  if (DEVICE_ENDPOINTS.has(name)) await ensureDeviceId();
  return send(name, options as Options<K> | undefined);
}

async function send<K extends ApiEndpoint>(name: K, options?: Options<K>): Promise<ApiResponse<K>> {
  const endpoint: (typeof api)[ApiEndpoint] = api[name];
  const opts = (options ?? {}) as {
    params?: Record<string, string>;
    query?: object;
    body?: unknown;
  };
  const path = endpoint.path.replace(/:(\w+)/g, (_, key: string) =>
    encodeURIComponent(opts.params?.[key] ?? ''),
  );
  await preferences.ready();
  const deviceId = name === 'registerDevice' ? null : savedDeviceId();
  const res = await getTransport().http.request({
    method: endpoint.method,
    path,
    query: toQuery(opts.query),
    body: opts.body,
    headers: deviceId ? { [DEVICE_ID_HEADER]: deviceId } : {},
  });
  if (res.status < 200 || res.status >= 300) {
    const err = ApiError.safeParse(res.body);
    throw new ApiClientError(
      res.status,
      err.success ? err.data.code : 'HTTP_ERROR',
      err.success ? err.data.message : `Request failed (${res.status})`,
    );
  }
  return endpoint.response.parse(res.body) as ApiResponse<K>;
}
