import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('stocks', (t) => {
    t.string('symbol').primary();
    /** Catalogue order, from the fixture order (as the mock lists stocks). */
    t.integer('position').notNullable().unique();
    t.string('name').notNullable();
    t.string('exchange').notNullable();
    t.boolean('tradable').notNullable();
    t.boolean('fractionable').notNullable();
    t.boolean('shortable').notNullable();
    t.boolean('marginable').notNullable();
  });
  await knex.schema.createTable('watchlists', (t) => {
    t.increments('id').primary();
    t.bigInteger('created_at').notNullable();
    t.bigInteger('updated_at').notNullable();
  });
  await knex.schema.createTable('watchlist_items', (t) => {
    t.integer('watchlist_id')
      .notNullable()
      .references('id')
      .inTable('watchlists')
      .onDelete('CASCADE');
    t.string('symbol').notNullable().references('symbol').inTable('stocks');
    t.bigInteger('added_at').notNullable();
    t.unique(['watchlist_id', 'symbol']);
  });
  await knex.schema.createTable('devices', (t) => {
    t.string('device_id').primary();
    t.integer('watchlist_id').notNullable().references('id').inTable('watchlists');
    t.string('device_name').notNullable();
    t.string('platform').notNullable();
    t.bigInteger('created_at').notNullable();
    t.index(['watchlist_id']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable('devices');
  await knex.schema.dropTable('watchlist_items');
  await knex.schema.dropTable('watchlists');
  await knex.schema.dropTable('stocks');
}
