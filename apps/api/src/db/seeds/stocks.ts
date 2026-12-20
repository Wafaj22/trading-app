import { Stock } from '@trading/contracts';
import type { Knex } from 'knex';
import fixture from '../../../../web/src/_mocks/fixtures/stocks.json' with { type: 'json' };

/** One catalogue source: the web mock's fixture (extra `sample` fields are dropped). */
export function catalogue(): Stock[] {
  return Stock.array().parse(fixture);
}

/** Upserts the catalogue; `position` follows the fixture order. Idempotent. */
export async function seedStocks(knex: Knex): Promise<number> {
  const rows = catalogue().map((s, position) => ({ ...s, position }));
  await knex.transaction(async (trx) => {
    // Shift positions out of the way first so the UNIQUE(position) index never collides.
    await trx('stocks').update({ position: knex.raw('-1 - position') });
    for (let i = 0; i < rows.length; i += 100) {
      await trx('stocks')
        .insert(rows.slice(i, i + 100))
        .onConflict('symbol')
        .merge();
    }
    // Stocks no longer in the fixture keep a row (watchlists may hold them); move them to the end.
    await trx('stocks')
      .where('position', '<', 0)
      .update({ position: knex.raw('? - position', [rows.length - 1]) });
  });
  return rows.length;
}
