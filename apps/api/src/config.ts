import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';

// One .env at the repo root, whatever the working directory. Absent in Docker (env_file instead).
loadDotenv({ path: fileURLToPath(new URL('../../../.env', import.meta.url)), quiet: true });

/** `apps/api`: a relative DB_PATH resolves from here, whatever the working directory. */
const API_ROOT = fileURLToPath(new URL('..', import.meta.url));

const csv = z
  .string()
  .default('')
  .transform((s) =>
    s
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean),
  );

const Env = z.object({
  ALPACA_KEY_ID: z.string().min(1),
  ALPACA_SECRET_KEY: z.string().min(1),
  FINNHUB_API_KEY: z.string().min(1),
  DB_PATH: z.string().min(1).default('./data/trading.db'),
  PORT: z.coerce.number().int().positive().default(8080),
  /** Comma-separated web origins; Capacitor origins are always allowed. */
  CORS_ORIGIN: csv,
  /** Behind a reverse proxy: take the client IP from X-Forwarded-For (link rate limits). */
  TRUST_PROXY: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  ALPACA_DATA_URL: z.url().default('https://data.alpaca.markets'),
  ALPACA_TRADING_URL: z.url().default('https://paper-api.alpaca.markets'),
  ALPACA_STREAM_URL: z.url().default('wss://stream.data.alpaca.markets/v2/iex'),
  FINNHUB_URL: z.url().default('https://finnhub.io/api/v1'),
});

export type Config = {
  alpaca: {
    keyId: string;
    secretKey: string;
    dataUrl: string;
    tradingUrl: string;
    streamUrl: string;
  };
  finnhub: { apiKey: string; url: string };
  dbPath: string;
  port: number;
  corsOrigins: string[];
  logLevel: z.infer<typeof Env>['LOG_LEVEL'];
  trustProxy: boolean;
};

/** Capacitor's iOS and Android web view origins. */
export const CAPACITOR_ORIGINS = ['capacitor://localhost', 'http://localhost'];

/** Reads and validates the environment. Errors name the variable, never its value. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = Env.safeParse(env);
  if (!parsed.success) {
    const names = parsed.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`Invalid or missing environment variables: ${names}`);
  }
  const e = parsed.data;
  return {
    alpaca: {
      keyId: e.ALPACA_KEY_ID,
      secretKey: e.ALPACA_SECRET_KEY,
      dataUrl: e.ALPACA_DATA_URL,
      tradingUrl: e.ALPACA_TRADING_URL,
      streamUrl: e.ALPACA_STREAM_URL,
    },
    finnhub: { apiKey: e.FINNHUB_API_KEY, url: e.FINNHUB_URL },
    dbPath: e.DB_PATH === ':memory:' ? e.DB_PATH : resolve(API_ROOT, e.DB_PATH),
    port: e.PORT,
    corsOrigins: [...new Set([...e.CORS_ORIGIN, ...CAPACITOR_ORIGINS])],
    logLevel: e.LOG_LEVEL,
    trustProxy: e.TRUST_PROXY,
  };
}
