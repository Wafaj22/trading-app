import type { Knex } from 'knex';
import * as init from './001_init';

type Migration = { up(knex: Knex): Promise<void>; down(knex: Knex): Promise<void> };

/** Migrations are imported (not read from disk) so they run the same under tsx, tests and Docker. */
const MIGRATIONS: Record<string, Migration> = { '001_init': init };

export const migrationSource: Knex.MigrationSource<string> = {
  getMigrations: async () => Object.keys(MIGRATIONS).sort(),
  getMigrationName: (name) => name,
  getMigration: async (name) => MIGRATIONS[name]!,
};
