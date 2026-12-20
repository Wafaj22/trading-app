import {
  DeviceId,
  type Device,
  LinkDeviceRequest,
  RegisterDeviceRequest,
  type DevicesResponse,
  type RegisterDeviceResponse,
  type WatchlistResponse,
} from '@trading/contracts';
import { AttemptLimiter } from '../lib/attempt-limiter';
import type { Logger } from '../logger';
import type { StocksRepository } from '../repositories/stocks';
import type { DeviceRecord, WatchlistRepository } from '../repositories/watchlist';
import { HttpError, notFound } from './errors';
import type { LiveFeedService } from './LiveFeedService';

/** Same alphabet as the mock: no 0/O or 1/I. */
const ID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function randomDeviceId(random: () => number = Math.random): string {
  const block = () =>
    Array.from({ length: 4 }, () => ID_CHARS[Math.floor(random() * ID_CHARS.length)]).join('');
  return `${block()}-${block()}`;
}

const invalidDevice = () =>
  new HttpError(400, 'INVALID_BODY', 'Missing or invalid X-Device-Id header');
const deviceNotFound = () => new HttpError(404, 'DEVICE_NOT_FOUND', 'Device not found');

type Deps = {
  watchlists: WatchlistRepository;
  stocks: StocksRepository;
  liveFeed: LiveFeedService;
  log: Logger;
  limiter?: AttemptLimiter;
  now?: () => number;
  newDeviceId?: () => string;
};

/** Devices, linking and the shared watchlist. Devices are identified by `X-Device-Id`. */
export class WatchlistService {
  private readonly now: () => number;
  private readonly limiter: AttemptLimiter;
  private readonly newDeviceId: () => string;

  constructor(private readonly deps: Deps) {
    this.now = deps.now ?? Date.now;
    this.limiter = deps.limiter ?? new AttemptLimiter();
    this.newDeviceId = deps.newDeviceId ?? (() => randomDeviceId());
  }

  /**
   * The calling device. Missing or malformed header → null. A well-formed unknown ID is created
   * ("Unknown device", web) with an empty watchlist, e.g. a browser that kept its mock ID.
   */
  private async device(header: string | undefined): Promise<DeviceRecord | null> {
    const id = DeviceId.safeParse(header);
    if (!id.success) return null;
    const found = await this.deps.watchlists.findDevice(id.data);
    if (found) return found;
    await this.deps.watchlists.createDevice({
      deviceId: id.data,
      deviceName: 'Unknown device',
      platform: 'web',
      createdAt: this.now(),
    });
    this.deps.log.info('created unknown device from header');
    return this.deps.watchlists.findDevice(id.data);
  }

  private async requireDevice(header: string | undefined): Promise<DeviceRecord> {
    const d = await this.device(header);
    if (!d) throw invalidDevice();
    return d;
  }

  private async watchlistBody(watchlistId: number): Promise<WatchlistResponse> {
    const { symbols, updatedAt } = await this.deps.watchlists.items(watchlistId);
    const [stocks, prices] = await Promise.all([
      this.deps.stocks.findMany(symbols),
      this.deps.liveFeed.getPrices(symbols, { strict: false }),
    ]);
    return {
      items: symbols.flatMap((s) => {
        const stock = stocks.get(s);
        return stock ? [{ ...stock, price: prices.get(s) ?? null }] : [];
      }),
      updatedAt,
    };
  }

  /** No device header → an empty list. */
  async getWatchlist(header: string | undefined): Promise<WatchlistResponse> {
    const d = await this.device(header);
    if (!d) return { items: [], updatedAt: this.now() };
    return this.watchlistBody(d.watchlistId);
  }

  async addItem(header: string | undefined, symbol: string): Promise<WatchlistResponse> {
    const d = await this.requireDevice(header);
    const stock = await this.deps.stocks.find(symbol);
    if (!stock) throw notFound();
    await this.deps.watchlists.addItem(d.watchlistId, stock.symbol, this.now());
    return this.watchlistBody(d.watchlistId);
  }

  async removeItem(header: string | undefined, symbol: string): Promise<WatchlistResponse> {
    const d = await this.requireDevice(header);
    await this.deps.watchlists.removeItem(d.watchlistId, symbol.toUpperCase(), this.now());
    return this.watchlistBody(d.watchlistId);
  }

  async register(body: unknown): Promise<RegisterDeviceResponse> {
    const parsed = RegisterDeviceRequest.safeParse(body);
    if (!parsed.success) throw new HttpError(400, 'INVALID_BODY', 'Invalid device');
    for (let i = 0; i < 20; i++) {
      const deviceId = this.newDeviceId();
      const created = await this.deps.watchlists.createDevice({
        deviceId,
        deviceName: parsed.data.deviceName.slice(0, 100),
        platform: parsed.data.platform,
        createdAt: this.now(),
      });
      if (created) {
        this.deps.log.info({ platform: parsed.data.platform }, 'device registered');
        return { deviceId };
      }
    }
    throw new Error('Could not allocate a device ID');
  }

  private async devicesBody(self: DeviceRecord): Promise<DevicesResponse> {
    const [devices, count] = await Promise.all([
      this.deps.watchlists.devicesOn(self.watchlistId),
      this.deps.watchlists.countItems(self.watchlistId),
    ]);
    const strip = (d: DeviceRecord): Device => ({
      deviceId: d.deviceId,
      deviceName: d.deviceName,
      platform: d.platform,
      createdAt: d.createdAt,
    });
    return {
      thisDevice: strip(self),
      linked: devices.filter((d) => d.deviceId !== self.deviceId).map(strip),
      watchlistCount: count,
    };
  }

  async listDevices(header: string | undefined): Promise<DevicesResponse> {
    return this.devicesBody(await this.requireDevice(header));
  }

  /**
   * Joins the target device's watchlist (the caller's old list goes if nobody else uses it).
   * Rate-limited per IP and per device, with a lockout after repeated unknown IDs.
   */
  async link(header: string | undefined, body: unknown, ip: string): Promise<DevicesResponse> {
    const self = await this.requireDevice(header);
    const parsed = LinkDeviceRequest.safeParse(body);
    if (!parsed.success) throw new HttpError(400, 'INVALID_BODY', 'Invalid device ID');
    const keys = [`ip:${ip}`, `device:${self.deviceId}`];
    if (!this.limiter.tryAttempt(keys)) {
      this.deps.log.warn('link attempts rate-limited');
      throw new HttpError(429, 'TOO_MANY_ATTEMPTS', 'Too many attempts. Try again later.');
    }
    const { deviceId } = parsed.data;
    if (deviceId === self.deviceId)
      throw new HttpError(400, 'OWN_DEVICE_ID', 'This is your own device ID');
    const target = await this.deps.watchlists.findDevice(deviceId);
    if (!target) {
      this.limiter.recordFailure(keys);
      throw deviceNotFound();
    }
    this.limiter.recordSuccess(keys);
    await this.deps.watchlists.moveToWatchlist(self.deviceId, target.watchlistId);
    return this.devicesBody({ ...self, watchlistId: target.watchlistId });
  }

  /** Gives another device sharing the caller's list a new empty list. */
  async unlink(header: string | undefined, deviceId: string): Promise<DevicesResponse> {
    const self = await this.requireDevice(header);
    const target = DeviceId.safeParse(deviceId).success
      ? await this.deps.watchlists.findDevice(deviceId)
      : null;
    if (!target || target.deviceId === self.deviceId || target.watchlistId !== self.watchlistId) {
      throw deviceNotFound();
    }
    await this.deps.watchlists.detach(target.deviceId, this.now());
    return this.devicesBody(self);
  }
}
