import { MAX_VISIBLE_SYMBOLS, ServerMessage, type ClientMessage } from '@trading/contracts';
import { usePriceStore } from '@/stores/price-store';
import { getTransport, type SocketConnection } from './transport';

const BASE_DELAY_MS = 1_000;
const MAX_DELAY_MS = 30_000;

export type Subscription = { detail: string | null; visible: string[] };

/** The app's single price socket: reconnects with backoff and re-sends the subscription. */
class WsClient {
  private conn: SocketConnection | null = null;
  private open = false;
  private running = false;
  private attempt = 0;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private subscription: Subscription = { detail: null, visible: [] };

  start(): void {
    if (this.running) return;
    this.running = true;
    this.connect();
  }

  stop(): void {
    this.running = false;
    this.clearRetry();
    this.conn?.close();
    this.conn = null;
    usePriceStore.getState().setSocket('idle');
  }

  /** Reconnect now (e.g. back online), skipping any pending backoff. */
  reconnect(): void {
    if (!this.running) return;
    this.attempt = 0;
    this.clearRetry();
    this.conn?.close();
    this.connect();
  }

  setSubscription(sub: Subscription): void {
    this.subscription = { detail: sub.detail, visible: sub.visible.slice(0, MAX_VISIBLE_SYMBOLS) };
    this.sendSubscription();
  }

  private connect(): void {
    const store = usePriceStore.getState();
    if (!store.online) {
      store.setSocket('closed');
      return;
    }
    store.setSocket('connecting');
    const conn = getTransport().socket.connect({
      onOpen: () => {
        if (this.conn !== conn) return;
        this.open = true;
        this.attempt = 0;
        usePriceStore.getState().setSocket('open');
        this.sendSubscription();
      },
      onMessage: (data) => {
        if (this.conn !== conn) return;
        const msg = ServerMessage.safeParse(data);
        if (!msg.success) return;
        const s = usePriceStore.getState();
        if (msg.data.type === 'price') s.upsertPrice(msg.data.price);
        else s.setUpstream(msg.data.connected);
      },
      onClose: () => {
        if (this.conn !== conn) return;
        this.open = false;
        this.conn = null;
        usePriceStore.getState().setSocket('closed');
        this.scheduleRetry();
      },
    });
    this.conn = conn;
  }

  private sendSubscription(): void {
    if (!this.open || !this.conn) return;
    const msg: ClientMessage = { type: 'subscribe.visible', ...this.subscription };
    this.conn.send(msg);
  }

  private scheduleRetry(): void {
    if (!this.running || !usePriceStore.getState().online) return;
    const delay = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** this.attempt);
    this.attempt += 1;
    this.retryTimer = setTimeout(() => this.connect(), delay * (0.5 + Math.random() / 2));
  }

  private clearRetry(): void {
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryTimer = null;
  }
}

export const wsClient = new WsClient();
