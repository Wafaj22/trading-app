import { MAX_VISIBLE_SYMBOLS, ServerMessage, type ClientMessage } from '@trading/contracts';
import { usePriceStore, type SocketState } from '@/stores/price-store';
import {
  electLeader,
  onTabMessage,
  postToTabs,
  tabId,
  type Subscription,
  type TabMessage,
  type TabState,
} from './tab-leader';
import { getTransport, type SocketConnection } from './transport';

const BASE_DELAY_MS = 1_000;
const MAX_DELAY_MS = 30_000;
/** The socket closes only if every tab stays hidden this long. */
const HIDDEN_GRACE_MS = 10_000;

const EMPTY: Subscription = { detail: null, visible: [] };

/**
 * The app's single price socket. Only the leader tab connects (reconnects with backoff,
 * re-sends the subscription) and relays prices and socket state to the other tabs.
 * Follower tabs send their subscription and visibility to the leader, which subscribes
 * to the union (its own symbols first, ≤ 30) and closes only once every tab is hidden.
 */
class WsClient {
  private conn: SocketConnection | null = null;
  /** During a reconnect: the old socket, kept until the new one opens. */
  private previous: SocketConnection | null = null;
  private open = false;
  /** The socket should be connected (leader with a visible tab, or within the grace time). */
  private running = false;
  private started = false;
  private leader = false;
  private attempt = 0;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private hiddenTimer: ReturnType<typeof setTimeout> | null = null;
  private own: TabState = { tabId, sub: EMPTY, visible: true };
  private others = new Map<string, TabState>();
  private election: { release(): void } | null = null;
  private stopListening: (() => void) | null = null;

  /** Joins the tabs: listens to the channel and waits to become leader. */
  start(visible: boolean): void {
    if (this.started) return;
    this.started = true;
    this.own = { ...this.own, visible };
    this.stopListening = onTabMessage((msg) => this.handleTabMessage(msg));
    this.election = electLeader(() => this.becomeLeader());
    postToTabs({ type: 'tab', state: this.own });
  }

  /** Leaves the tabs (e.g. on `pagehide`): closes the socket and hands the lead over. */
  stop(): void {
    if (!this.started) return;
    this.started = false;
    postToTabs({ type: 'tab.gone', tabId });
    this.stopListening?.();
    this.stopListening = null;
    this.disconnect();
    this.leader = false;
    this.others.clear();
    this.election?.release();
    this.election = null;
  }

  /** This tab became visible or hidden. */
  setVisible(visible: boolean): void {
    this.own = { ...this.own, visible };
    if (this.leader) this.updateActivity();
    else postToTabs({ type: 'tab', state: this.own });
  }

  /**
   * Reconnect now (e.g. back online or resumed), skipping any pending backoff.
   * An open socket stays in use until the new one opens, so a healthy connection
   * never shows as connecting.
   */
  reconnect(): void {
    if (!this.running) return;
    this.attempt = 0;
    this.clearRetry();
    this.connect();
  }

  setSubscription(sub: Subscription): void {
    this.own = {
      ...this.own,
      sub: { detail: sub.detail, visible: sub.visible.slice(0, MAX_VISIBLE_SYMBOLS) },
    };
    if (this.leader) this.sendSubscription();
    else postToTabs({ type: 'tab', state: this.own });
  }

  private becomeLeader(): void {
    if (!this.started) return;
    this.leader = true;
    postToTabs({ type: 'leader.hello' });
    this.updateActivity();
  }

  private handleTabMessage(msg: TabMessage): void {
    const store = usePriceStore.getState();
    switch (msg.type) {
      case 'price':
        if (!this.leader) store.upsertPrice(msg.price);
        return;
      case 'upstream':
        if (!this.leader) store.setUpstream(msg.connected);
        return;
      case 'socket':
        if (!this.leader) store.setSocket(msg.state);
        return;
      case 'leader.hello':
        postToTabs({ type: 'tab', state: this.own });
        return;
      case 'tab':
        if (!this.leader) return;
        this.others.set(msg.state.tabId, msg.state);
        postToTabs({ type: 'socket', state: store.socket });
        postToTabs({ type: 'upstream', connected: store.upstreamConnected });
        this.updateActivity();
        this.sendSubscription();
        return;
      case 'tab.gone':
        if (!this.leader) return;
        this.others.delete(msg.tabId);
        this.updateActivity();
        this.sendSubscription();
        return;
      case 'watchlist.changed':
        return;
    }
  }

  /** Leader only: connect while any tab is visible; disconnect after every tab is hidden for a while. */
  private updateActivity(): void {
    const anyVisible = this.own.visible || [...this.others.values()].some((t) => t.visible);
    if (anyVisible) {
      this.clearHiddenTimer();
      if (!this.running) {
        this.running = true;
        this.connect();
      }
    } else if (this.running && !this.hiddenTimer) {
      this.hiddenTimer = setTimeout(() => {
        this.hiddenTimer = null;
        this.disconnect();
      }, HIDDEN_GRACE_MS);
    }
  }

  private disconnect(): void {
    this.running = false;
    this.clearRetry();
    this.clearHiddenTimer();
    this.dropConnections();
    this.setSocket('idle');
  }

  private setSocket(state: SocketState): void {
    usePriceStore.getState().setSocket(state);
    if (this.leader) postToTabs({ type: 'socket', state });
  }

  /** Closes the current and the previous socket; their close handlers are ignored. */
  private dropConnections(): void {
    const { conn, previous } = this;
    this.conn = null;
    this.previous = null;
    this.open = false;
    conn?.close();
    previous?.close();
  }

  /** Closes the old socket kept during a reconnect. */
  private dropPrevious(): void {
    const { previous } = this;
    this.previous = null;
    previous?.close();
  }

  private connect(): void {
    if (!usePriceStore.getState().online) {
      this.dropConnections();
      this.setSocket('closed');
      return;
    }
    // Keep an open socket until the new one opens; drop one that never opened.
    if (this.open && this.conn) {
      this.dropPrevious();
      this.previous = this.conn;
      this.conn = null;
      this.open = false;
    } else {
      const stale = this.conn;
      this.conn = null;
      stale?.close();
    }
    if (!this.previous) this.setSocket('connecting');
    const conn = getTransport().socket.connect({
      onOpen: () => {
        if (this.conn !== conn) return;
        this.dropPrevious();
        this.open = true;
        this.attempt = 0;
        this.setSocket('open');
        this.sendSubscription();
      },
      onMessage: (data) => {
        if (this.conn !== conn) return;
        const msg = ServerMessage.safeParse(data);
        if (!msg.success) return;
        const s = usePriceStore.getState();
        if (msg.data.type === 'price') {
          if (s.upsertPrice(msg.data.price)) postToTabs({ type: 'price', price: msg.data.price });
        } else {
          s.setUpstream(msg.data.connected);
          postToTabs({ type: 'upstream', connected: msg.data.connected });
        }
      },
      onClose: () => {
        if (this.conn !== conn) return;
        this.dropPrevious();
        this.open = false;
        this.conn = null;
        this.setSocket('closed');
        this.scheduleRetry();
      },
    });
    this.conn = conn;
  }

  /** The union of every tab's symbols, this tab's first; other tabs' details count as visible. */
  private mergedSubscription(): Subscription {
    const symbols = new Set(this.own.sub.visible);
    for (const t of this.others.values()) {
      if (t.sub.detail) symbols.add(t.sub.detail);
      t.sub.visible.forEach((s) => symbols.add(s));
    }
    if (this.own.sub.detail) symbols.delete(this.own.sub.detail);
    return { detail: this.own.sub.detail, visible: [...symbols].slice(0, MAX_VISIBLE_SYMBOLS) };
  }

  private sendSubscription(): void {
    if (!this.open || !this.conn) return;
    const msg: ClientMessage = { type: 'subscribe.visible', ...this.mergedSubscription() };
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

  private clearHiddenTimer(): void {
    if (this.hiddenTimer) clearTimeout(this.hiddenTimer);
    this.hiddenTimer = null;
  }
}

export const wsClient = new WsClient();
