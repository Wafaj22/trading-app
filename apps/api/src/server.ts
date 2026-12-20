import { type Config, loadConfig } from './config';
import { compose, realProviders } from './composition-root';
import { createKnex, migrate } from './db/knex';
import { seedStocks } from './db/seeds/stocks';
import { createLogger } from './logger';

const CLOCK_REFRESH_MS = 60_000;

let config: Config;
try {
  config = loadConfig();
} catch (err) {
  // A config error is the user's to fix: print the message (variable names only), no stack trace.
  console.error(
    `Config error: ${(err as Error).message}. Copy .env.example to .env at the repo root and fill it in.`,
  );
  process.exit(1);
}
const log = createLogger(config.logLevel);
const knex = createKnex(config.dbPath);
await migrate(knex);
const seeded = await seedStocks(knex);
log.info({ stocks: seeded }, 'catalogue ready');

const { app, gateway, liveFeed, market } = await compose({
  knex,
  providers: realProviders(config, log),
  log,
  corsOrigins: config.corsOrigins,
  trustProxy: config.trustProxy,
});
gateway.attach(app.server);
liveFeed.start();

// Keep the phase fresh so live trades are applied only while the market is open.
const refreshClock = () =>
  market
    .getMarketStatus()
    .catch((err: Error) => log.warn({ err: err.message }, 'clock refresh failed'));
void refreshClock();
const clockTimer = setInterval(refreshClock, CLOCK_REFRESH_MS);

await app.listen({ port: config.port, host: '0.0.0.0' });

let stopping = false;
async function shutdown(signal: string) {
  if (stopping) return;
  stopping = true;
  log.info({ signal }, 'shutting down');
  clearInterval(clockTimer);
  gateway.close();
  liveFeed.stop();
  await app.close();
  await knex.destroy();
  process.exit(0);
}
process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
