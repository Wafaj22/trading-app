import { loadConfig } from '../config';
import { createKnex, migrate } from './knex';
import { seedStocks } from './seeds/stocks';

/** `pnpm --filter @trading/api seed`: migrate, then upsert the catalogue. */
const config = loadConfig();
const knex = createKnex(config.dbPath);
await migrate(knex);
const count = await seedStocks(knex);
console.log(`Seeded ${count} stocks into ${config.dbPath}`);
await knex.destroy();
