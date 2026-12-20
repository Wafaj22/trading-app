import WebSocket from 'ws';
import { z } from 'zod';
import type { Logger } from '../../logger';
import type { MarketStream, Trade } from '../../ports';

export type AlpacaStreamConfig = { keyId: string; secretKey: string; streamUrl: string };

const Frame = z.discriminatedUnion('T', [
  z.object({ T: z.literal('success'), msg: z.string() }),
  z.object({ T: z.literal('error'), code: z.number(), msg: z.string() }),
  z.object({ T: z.literal('subscription'), trades: z.array(z.string()).optional() }),
  z.object({ T: z.literal('t'), S: z.string(), p: z.number(), s: z.number(), t: z.string() }),
]);

/** Alpaca error codes that retrying cannot fix. */
const FATAL_CODES = new Set([401, 402, 403, 404]);
const BASE_DELAY_MS = 1_000;
const MAX_DELAY_MS = 60_000;

/**
 * One Alpaca trades connection: auth before subscribe, resubscribe after reconnect,
 * reconnect with backoff (not after auth errors).
 */
export class AlpacaStream implements MarketStream {
  private ws: WebSocket | null = null;
  private authenticated = false;
  private stopped = false;
  private attempt = 0;
  private retryTimer: NodeJS.Timeout | null = null;
  private readonly symbols = new Set<string>();
  private readonly tradeListeners = new Set<(t: Trade) => void>();
  private readonly connListeners = new Set<(c: boolean) => void>();

  constructor(
    private readonly config: AlpacaStreamConfig,
    private readonly log: Logger,
  ) {}

  connect(): void {
    if (this.ws || this.stopped) return;
    const ws = new WebSocket(this.config.streamUrl);
    this.ws = ws;
    ws.on('message', (data) => this.handleMessage(String(data)));
    ws.on('error', (err) => this.log.warn({ err: err.message }, 'alpaca stream error'));
    ws.on('close', (code) => {
      if (this.ws !== ws) return;
      this.ws = null;
      this.setAuthenticated(false);
      this.log.info({ code }, 'alpaca stream closed');
      this.scheduleReconnect();
    });
  }

  close(): void {
    this.stopped = true;
    if (this.retryTimer) clearTimeout(this.retryTimer);
    const ws = this.ws;
    this.ws = null;
    ws?.close();
    this.setAuthenticated(false);
  }

  subscribe(symbols: string[]): void {
    const added = symbols.filter((s) => !this.symbols.has(s));
    added.forEach((s) => this.symbols.add(s));
    if (added.length) this.send({ action: 'subscribe', trades: added });
  }

  unsubscribe(symbols: string[]): void {
    const removed = symbols.filter((s) => this.symbols.has(s));
    removed.forEach((s) => this.symbols.delete(s));
    if (removed.length) this.send({ action: 'unsubscribe', trades: removed });
  }

  onTrade(cb: (t: Trade) => void): () => void {
    this.tradeListeners.add(cb);
    return () => this.tradeListeners.delete(cb);
  }

  onConnectionChange(cb: (connected: boolean) => void): () => void {
    this.connListeners.add(cb);
    return () => this.connListeners.delete(cb);
  }

  private send(msg: object): void {
    if (this.authenticated && this.ws?.readyState === WebSocket.OPEN)
      this.ws.send(JSON.stringify(msg));
  }

  private handleMessage(raw: string): void {
    let frames: unknown;
    try {
      frames = JSON.parse(raw);
    } catch {
      return;
    }
    if (!Array.isArray(frames)) return;
    for (const f of frames) {
      const frame = Frame.safeParse(f);
      if (!frame.success) continue;
      const m = frame.data;
      if (m.T === 't') {
        const trade: Trade = { symbol: m.S, price: m.p, size: m.s, timestamp: Date.parse(m.t) };
        this.tradeListeners.forEach((l) => l(trade));
      } else if (m.T === 'success' && m.msg === 'connected') {
        this.ws?.send(
          JSON.stringify({ action: 'auth', key: this.config.keyId, secret: this.config.secretKey }),
        );
      } else if (m.T === 'success' && m.msg === 'authenticated') {
        this.attempt = 0;
        this.setAuthenticated(true);
        this.log.info({ symbols: this.symbols.size }, 'alpaca stream authenticated');
        if (this.symbols.size) this.send({ action: 'subscribe', trades: [...this.symbols] });
      } else if (m.T === 'subscription') {
        this.log.debug({ symbols: m.trades?.length ?? 0 }, 'alpaca subscription');
      } else if (m.T === 'error') {
        this.log.error({ code: m.code, msg: m.msg }, 'alpaca stream error frame');
        if (FATAL_CODES.has(m.code)) {
          this.stopped = true;
          this.ws?.close();
        }
      }
    }
  }

  private setAuthenticated(value: boolean): void {
    if (this.authenticated === value) return;
    this.authenticated = value;
    this.connListeners.forEach((l) => l(value));
  }

  private scheduleReconnect(): void {
    if (this.stopped) return;
    const delay =
      Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** this.attempt) * (0.5 + Math.random() / 2);
    this.attempt += 1;
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      this.connect();
    }, delay);
  }
}
