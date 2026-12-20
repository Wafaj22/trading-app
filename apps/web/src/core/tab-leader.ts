import type { StockPrice } from '@trading/contracts';
import type { SocketState } from '@/stores/price-store';
import { isNative } from './native';

export type Subscription = { detail: string | null; visible: string[] };

/** What one tab tells the leader: its subscription and whether it is visible. */
export type TabState = { tabId: string; sub: Subscription; visible: boolean };

export type TabMessage =
  | { type: 'price'; price: StockPrice }
  | { type: 'upstream'; connected: boolean }
  | { type: 'socket'; state: SocketState }
  | { type: 'tab'; state: TabState }
  | { type: 'tab.gone'; tabId: string }
  /** A new leader asks every tab to send its `tab` state. */
  | { type: 'leader.hello' }
  | { type: 'watchlist.changed' };

const CHANNEL = 'trading-app';
const LOCK = 'trading-app-leader';

export const tabId = Math.random().toString(36).slice(2);

const channel =
  !isNative && typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL) : null;

/** Sends a message to every other tab of the app (no-op on native). */
export function postToTabs(msg: TabMessage): void {
  channel?.postMessage(msg);
}

/** Listens for messages from other tabs. Returns an unsubscribe function. */
export function onTabMessage(handler: (msg: TabMessage) => void): () => void {
  if (!channel) return () => undefined;
  const listener = (e: MessageEvent<TabMessage>) => handler(e.data);
  channel.addEventListener('message', listener);
  return () => channel.removeEventListener('message', listener);
}

/**
 * Elects one leader tab with the Web Locks API; the lock is held until `release()`
 * or the tab closes, then the next waiting tab gets it. Native, or a browser without
 * locks or BroadcastChannel: this tab leads alone (one socket per tab).
 */
export function electLeader(onLeader: () => void): { release(): void } {
  if (!channel || typeof navigator === 'undefined' || !navigator.locks) {
    onLeader();
    return { release: () => undefined };
  }
  let release: (() => void) | null = null;
  let released = false;
  void navigator.locks
    .request(LOCK, () => {
      if (released) return Promise.resolve();
      onLeader();
      return new Promise<void>((resolve) => (release = resolve));
    })
    .catch(() => undefined);
  return {
    release() {
      released = true;
      release?.();
    },
  };
}
