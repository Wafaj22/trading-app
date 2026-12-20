import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import knexFactory, { type Knex } from 'knex';
import { migrationSource } from './migrations';

export type { Knex };

type SqliteConnection = { pragma(sql: string): unknown };

/** SQLite through better-sqlite3: WAL, foreign keys on, one connection. `:memory:` for tests. */
export function createKnex(filename: string): Knex {
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true });
  return knexFactory({
    client: 'better-sqlite3',
    connection: { filename },
    useNullAsDefault: true,
    pool: {
      min: 1,
      max: 1,
      afterCreate: (conn: SqliteConnection, done: (err: Error | null) => void) => {
        conn.pragma('journal_mode = WAL');
        conn.pragma('foreign_keys = ON');
        done(null);
      },
    },
  });
}

export async function migrate(knex: Knex): Promise<void> {
  await knex.migrate.latest({ migrationSource });
}
