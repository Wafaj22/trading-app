import type { IncomingMessage, Server } from 'node:http';
import type { Duplex } from 'node:stream';
import { ClientMessage, type ServerMessage, type StockPrice } from '@trading/contracts';
import { WebSocket, WebSocketServer } from 'ws';
import type { Logger } from '../logger';
import type { LiveFeedService } from '../services/LiveFeedService';
import type { MarketService } from '../services/MarketService';

export const WS_PATH = '/ws';
const PING_INTERVAL_MS = 30_000;
const MAX_PAYLOAD_BYTES = 16 * 1024;

type Client = { id: string; ws: WebSocket; symbols: Set<string>; alive: boolean };

type Deps = {
  liveFeed: LiveFeedService;
  market: MarketService;
  log: Logger;
  /** Allowed browser origins; requests without an Origin (native apps, tools) pass. */
  allowedOrigins: string[];
};

/**
 * Price socket at `/ws`: `subscribe.visible` frames in, `price` and `upstream` frames out.
 * Prices go only to clients watching that symbol. Ping/pong drops dead sockets.
 */
export class MarketWsGateway {
  private readonly wss = new WebSocketServer({ noServer: true, maxPayload: MAX_PAYLOAD_BYTES });
  private readonly clients = new Map<WebSocket, Client>();
  private nextId = 0;
  private pingTimer: NodeJS.Timeout | null = null;
  private readonly unsubscribers: (() => void)[] = [];

  constructor(private readonly deps: Deps) {}

  attach(server: Server): void {
    server.on('upgrade', (req: IncomingMessage, socket: Duplex, head: Buffer) => {
      const path = (req.url ?? '').split('?')[0];
      const origin = req.headers.origin;
      if (path !== WS_PATH || (origin && !this.deps.allowedOrigins.includes(origin))) {
        socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
        socket.destroy();
        return;
      }
      this.wss.handleUpgrade(req, socket, head, (ws) => this.handleConnection(ws));
    });
    this.unsubscribers.push(
      this.deps.liveFeed.onPrice((p) => this.forward(p)),
      this.deps.liveFeed.onUpstream((connected) => this.broadcast({ type: 'upstream', connected })),
    );
    this.pingTimer = setInterval(() => this.ping(), PING_INTERVAL_MS);
  }

  get clientCount(): number {
    return this.clients.size;
  }

  close(): void {
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.unsubscribers.forEach((u) => u());
    for (const c of this.clients.values()) c.ws.terminate();
    this.clients.clear();
    this.wss.close();
  }

  private handleConnection(ws: WebSocket): void {
    const client: Client = { id: `c${++this.nextId}`, ws, symbols: new Set(), alive: true };
    this.clients.set(ws, client);
    this.deps.log.debug({ clients: this.clients.size }, 'ws client connected');
    this.send(client, { type: 'upstream', connected: this.deps.liveFeed.upstreamConnected });
    ws.on('pong', () => (client.alive = true));
    ws.on('message', (data) => void this.handleMessage(client, String(data)));
    ws.on('close', () => {
      this.clients.delete(ws);
      this.deps.liveFeed.removeClient(client.id);
      this.deps.log.debug({ clients: this.clients.size }, 'ws client disconnected');
    });
    ws.on('error', () => ws.terminate());
  }

  private async handleMessage(client: Client, raw: string): Promise<void> {
    let data: unknown;
    try {
      data = JSON.parse(raw);
    } catch {
      return;
    }
    const msg = ClientMessage.safeParse(data);
    if (!msg.success) return;
    const { detail, visible } = msg.data;
    // Detail first: it is the most important symbol.
    const requested = [
      ...new Set([...(detail ? [detail] : []), ...visible].map((s) => s.toUpperCase())),
    ];
    const symbols = await this.deps.market.knownSymbols(requested);
    if (!this.clients.has(client.ws)) return;
    client.symbols = new Set(symbols);
    this.deps.liveFeed.setClientSymbols(client.id, symbols);
  }

  private forward(price: StockPrice): void {
    const frame = JSON.stringify({ type: 'price', price } satisfies ServerMessage);
    for (const c of this.clients.values()) {
      if (c.symbols.has(price.symbol) && c.ws.readyState === WebSocket.OPEN) c.ws.send(frame);
    }
  }

  private broadcast(msg: ServerMessage): void {
    for (const c of this.clients.values()) this.send(c, msg);
  }

  private send(client: Client, msg: ServerMessage): void {
    if (client.ws.readyState === WebSocket.OPEN) client.ws.send(JSON.stringify(msg));
  }

  private ping(): void {
    for (const c of this.clients.values()) {
      if (!c.alive) {
        c.ws.terminate();
        continue;
      }
      c.alive = false;
      c.ws.ping();
    }
  }
}
