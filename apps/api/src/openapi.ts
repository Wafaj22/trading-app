import { OpenAPIRegistry, OpenApiGeneratorV31 } from '@asteasolutions/zod-to-openapi';
import { api, ApiError, DEVICE_ID_HEADER } from '@trading/contracts';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

/** Writes apps/api/openapi.json (OpenAPI 3.1) from `packages/contracts` (`api.ts`).
 *  Run: pnpm --filter @trading/api openapi */
function buildOpenApi() {
  const registry = new OpenAPIRegistry();
  const json = (schema: z.ZodType) => ({ 'application/json': { schema } });
  for (const [name, e] of Object.entries(api)) {
    const params = [...e.path.matchAll(/:(\w+)/g)].map((m) => m[1]!);
    const endpoint = e as { query?: z.ZodType; body?: z.ZodType };
    registry.registerPath({
      operationId: name,
      method: e.method.toLowerCase() as 'get' | 'post' | 'put' | 'delete',
      path: e.path.replace(/:(\w+)/g, '{$1}'),
      request: {
        headers: z.object({ [DEVICE_ID_HEADER]: z.string().optional() }),
        ...(params.length
          ? { params: z.object(Object.fromEntries(params.map((p) => [p, z.string()]))) }
          : {}),
        ...(endpoint.query ? { query: endpoint.query as z.ZodObject } : {}),
        ...(endpoint.body ? { body: { content: json(endpoint.body) } } : {}),
      },
      responses: {
        200: { description: 'OK', content: json(e.response) },
        ...Object.fromEntries(
          Object.entries(e.errors).map(([status, code]) => [
            status,
            { description: [code].flat().join(' | '), content: json(ApiError) },
          ]),
        ),
      },
    });
  }
  return new OpenApiGeneratorV31(registry.definitions).generateDocument({
    openapi: '3.1.0',
    info: { title: 'Trading API', version: '1.0.0' },
  });
}

const out = fileURLToPath(new URL('../openapi.json', import.meta.url));
writeFileSync(out, `${JSON.stringify(buildOpenApi(), null, 2)}\n`);
console.log(`Wrote ${out}`);
