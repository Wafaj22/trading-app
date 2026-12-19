import { api, ApiError, DEVICE_ID_HEADER, type ApiEndpoint } from '@trading/contracts';
import type { z } from 'zod';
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

/** Typed call to an endpoint from `packages/contracts`; validates the response. */
export async function apiRequest<K extends ApiEndpoint>(
  name: K,
  ...[options]: PathParams<Endpoints[K]['path']> extends never
    ? Endpoints[K] extends { body: z.ZodType }
      ? [Options<K>]
      : [Options<K>?]
    : [Options<K>]
): Promise<ApiResponse<K>> {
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
  const deviceId = preferences.get('deviceId');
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
