import type { Stock } from '@trading/contracts';
import type { Knex } from 'knex';

export const STOCK_FLAGS = ['tradable', 'fractionable', 'shortable', 'marginable'] as const;
export type StockFlag = (typeof STOCK_FLAGS)[number];

export type CatalogueQuery = {
  /** Trimmed search text; empty = browse. */
  q: string;
  exchange?: string;
  flags: Partial<Record<StockFlag, boolean>>;
  /** Last symbol of the previous page. */
  cursor?: string;
  limit: number;
};

type StockRow = Omit<Stock, StockFlag> & Record<StockFlag, number | boolean> & { position: number };

function toStock(r: StockRow): Stock {
  return {
    symbol: r.symbol,
    name: r.name,
    exchange: r.exchange,
    tradable: Boolean(r.tradable),
    fractionable: Boolean(r.fractionable),
    shortable: Boolean(r.shortable),
    marginable: Boolean(r.marginable),
  };
}

/** Search rank, as the mock: exact symbol 0, symbol prefix 1, name match 2. */
export function searchRank(symbol: string, q: string): number {
  const upper = q.toUpperCase();
  return symbol === upper ? 0 : symbol.startsWith(upper) ? 1 : 2;
}

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

export class UnknownCursorError extends Error {}

export function createStocksRepository(knex: Knex) {
  return {
    async find(symbol: string): Promise<Stock | null> {
      const row = await knex<StockRow>('stocks').where({ symbol: symbol.toUpperCase() }).first();
      return row ? toStock(row) : null;
    },

    async findMany(symbols: string[]): Promise<Map<string, Stock>> {
      if (!symbols.length) return new Map();
      const rows = await knex<StockRow>('stocks').whereIn('symbol', symbols);
      return new Map(rows.map((r) => [r.symbol, toStock(r)]));
    },

    /** Symbols from `symbols` that exist in the catalogue. */
    async existing(symbols: string[]): Promise<Set<string>> {
      if (!symbols.length) return new Set();
      const rows = await knex('stocks').whereIn('symbol', symbols).select('symbol');
      return new Set(rows.map((r: { symbol: string }) => r.symbol));
    },

    /**
     * One catalogue page, keyset-paged. Browse: by position. Search: by rank, then position.
     * Returns `limit + 1` rows at most so the caller can tell whether there is more.
     */
    async page(query: CatalogueQuery): Promise<{ items: Stock[]; hasMore: boolean }> {
      const { q, exchange, flags, cursor, limit } = query;
      const prefix = `${escapeLike(q.toUpperCase())}%`;
      const rankSql = 'CASE WHEN symbol = ? THEN 0 WHEN symbol LIKE ? ESCAPE ? THEN 1 ELSE 2 END';
      const rankArgs = [q.toUpperCase(), prefix, '\\'];
      const sql = knex<StockRow>('stocks').select('*');
      if (exchange) sql.where({ exchange });
      for (const flag of STOCK_FLAGS) {
        const v = flags[flag];
        if (v !== undefined) sql.where(flag, v);
      }
      if (q) {
        sql.where((w) =>
          w
            .whereRaw('symbol LIKE ? ESCAPE ?', [prefix, '\\'])
            .orWhereRaw('name LIKE ? ESCAPE ?', [`%${escapeLike(q)}%`, '\\']),
        );
      }
      if (cursor) {
        const last = await knex<StockRow>('stocks').where({ symbol: cursor.toUpperCase() }).first();
        if (!last) throw new UnknownCursorError(cursor);
        if (q) {
          const r = searchRank(last.symbol, q);
          sql.where((w) =>
            w
              .whereRaw(`(${rankSql}) > ?`, [...rankArgs, r])
              .orWhere((w2) =>
                w2
                  .whereRaw(`(${rankSql}) = ?`, [...rankArgs, r])
                  .andWhere('position', '>', last.position),
              ),
          );
        } else {
          sql.where('position', '>', last.position);
        }
      }
      if (q) sql.orderByRaw(`${rankSql}, position`, rankArgs);
      else sql.orderBy('position', 'asc');
      const rows = await sql.limit(limit + 1);
      return { items: rows.slice(0, limit).map(toStock), hasMore: rows.length > limit };
    },
  };
}

export type StocksRepository = ReturnType<typeof createStocksRepository>;
