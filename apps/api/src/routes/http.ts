import { api, DEVICE_ID_HEADER, type ApiEndpoint } from '@trading/contracts';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { z } from 'zod';

/** Parses a success body with the endpoint's contract schema before it is sent. */
function ok<K extends ApiEndpoint>(name: K, body: z.input<(typeof api)[K]['response']>) {
  return api[name].response.parse(body);
}

export function deviceHeader(req: FastifyRequest): string | undefined {
  const v = req.headers[DEVICE_ID_HEADER.toLowerCase()];
  return typeof v === 'string' ? v : undefined;
}

type RouteRequest = FastifyRequest<{
  Params: Record<string, string>;
  Querystring: Record<string, unknown>;
}>;

/** Registers an endpoint with the method and path from the contract's `api` map;
 *  the handler's result is parsed with the endpoint's response schema. */
export function route<K extends ApiEndpoint>(
  app: FastifyInstance,
  name: K,
  handler: (req: RouteRequest) => Promise<z.input<(typeof api)[K]['response']>>,
) {
  const { method, path } = api[name];
  app.route({
    method,
    url: path,
    handler: async (req) => ok(name, await handler(req as RouteRequest)),
  });
}
