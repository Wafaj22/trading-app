import type { Device, Platform } from '@trading/contracts';
import type { Knex } from 'knex';

type DeviceRow = {
  device_id: string;
  watchlist_id: number;
  device_name: string;
  platform: Platform;
  created_at: number;
};

export type DeviceRecord = Device & { watchlistId: number };

function toDevice(r: DeviceRow): DeviceRecord {
  return {
    deviceId: r.device_id,
    deviceName: r.device_name,
    platform: r.platform,
    createdAt: Number(r.created_at),
    watchlistId: r.watchlist_id,
  };
}

async function newWatchlist(trx: Knex.Transaction, now: number): Promise<number> {
  const [row] = await trx('watchlists')
    .insert({ created_at: now, updated_at: now })
    .returning('id');
  return (row as { id: number }).id;
}

/** Deletes a watchlist (items cascade) once no device uses it. */
async function dropIfOrphan(trx: Knex.Transaction, watchlistId: number): Promise<void> {
  const used = await trx('devices').where({ watchlist_id: watchlistId }).first();
  if (!used) await trx('watchlists').where({ id: watchlistId }).delete();
}

/** Devices, watchlists and items. Every change that touches several tables is one transaction. */
export function createWatchlistRepository(knex: Knex) {
  return {
    async findDevice(deviceId: string): Promise<DeviceRecord | null> {
      const row = await knex<DeviceRow>('devices').where({ device_id: deviceId }).first();
      return row ? toDevice(row) : null;
    },

    /** Creates a device with its own empty watchlist. False if the ID is taken. */
    async createDevice(device: Device): Promise<boolean> {
      return knex.transaction(async (trx) => {
        if (await trx('devices').where({ device_id: device.deviceId }).first()) return false;
        const watchlistId = await newWatchlist(trx, device.createdAt);
        await trx('devices').insert({
          device_id: device.deviceId,
          watchlist_id: watchlistId,
          device_name: device.deviceName,
          platform: device.platform,
          created_at: device.createdAt,
        });
        return true;
      });
    },

    /** Devices sharing a watchlist, newest first. */
    async devicesOn(watchlistId: number): Promise<DeviceRecord[]> {
      const rows = await knex<DeviceRow>('devices')
        .where({ watchlist_id: watchlistId })
        .orderBy([{ column: 'created_at', order: 'desc' }, { column: 'device_id' }]);
      return rows.map(toDevice);
    },

    /** Item symbols, oldest first, and the list's `updatedAt`. */
    async items(watchlistId: number): Promise<{ symbols: string[]; updatedAt: number }> {
      const list = await knex('watchlists').where({ id: watchlistId }).first();
      const rows = await knex('watchlist_items')
        .where({ watchlist_id: watchlistId })
        .orderByRaw('added_at, rowid')
        .select('symbol');
      return {
        symbols: rows.map((r: { symbol: string }) => r.symbol),
        updatedAt: Number(list?.updated_at ?? 0),
      };
    },

    async countItems(watchlistId: number): Promise<number> {
      const row = await knex('watchlist_items')
        .where({ watchlist_id: watchlistId })
        .count({ n: '*' })
        .first();
      return Number(row?.n ?? 0);
    },

    /** Idempotent add; bumps `updated_at` only when the item is new. */
    async addItem(watchlistId: number, symbol: string, now: number): Promise<void> {
      await knex.transaction(async (trx) => {
        const inserted = await trx('watchlist_items')
          .insert({ watchlist_id: watchlistId, symbol, added_at: now })
          .onConflict(['watchlist_id', 'symbol'])
          .ignore()
          .returning('symbol');
        if (inserted.length)
          await trx('watchlists').where({ id: watchlistId }).update({ updated_at: now });
      });
    },

    /** Idempotent remove; bumps `updated_at` only when something was removed. */
    async removeItem(watchlistId: number, symbol: string, now: number): Promise<void> {
      await knex.transaction(async (trx) => {
        const removed = await trx('watchlist_items')
          .where({ watchlist_id: watchlistId, symbol })
          .delete();
        if (removed) await trx('watchlists').where({ id: watchlistId }).update({ updated_at: now });
      });
    },

    /** Moves `deviceId` to `targetWatchlistId`; deletes its old list if no device uses it any more. */
    async moveToWatchlist(deviceId: string, targetWatchlistId: number): Promise<void> {
      await knex.transaction(async (trx) => {
        const row = await trx<DeviceRow>('devices').where({ device_id: deviceId }).first();
        if (!row || row.watchlist_id === targetWatchlistId) return;
        await trx('devices')
          .where({ device_id: deviceId })
          .update({ watchlist_id: targetWatchlistId });
        await dropIfOrphan(trx, row.watchlist_id);
      });
    },

    /** Moves `deviceId` to a new empty watchlist. */
    async detach(deviceId: string, now: number): Promise<void> {
      await knex.transaction(async (trx) => {
        const row = await trx<DeviceRow>('devices').where({ device_id: deviceId }).first();
        if (!row) return;
        const watchlistId = await newWatchlist(trx, now);
        await trx('devices').where({ device_id: deviceId }).update({ watchlist_id: watchlistId });
        await dropIfOrphan(trx, row.watchlist_id);
      });
    },
  };
}

export type WatchlistRepository = ReturnType<typeof createWatchlistRepository>;
