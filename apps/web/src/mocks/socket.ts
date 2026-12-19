import { ClientMessage, MAX_VISIBLE_SYMBOLS, type ServerMessage } from '@trading/contracts';
import type { SocketConnection, SocketTransport } from '@/core/transport';
import { tickPrice } from './data';
import { getScenario, subscribeScenario } from './scenarios';

const OPEN_DELAY_MS = 150;
const FAIL_DELAY_MS = 400;
const TICK_MS = 1_000;
const TICKS_PER_INTERVAL = 4;

/**
 * Fake price socket: live ticks only for subscribed symbols (≤ 30) while the market is open
 * and the upstream feed is up. Closes on a scenario change so the client reconnects.
 */
export const mockSocketTransport: SocketTransport = {
  connect({ onOpen, onMessage, onClose }): SocketConnection {
    let closed = false;
    let symbols: string[] = [];
    let ticker: ReturnType<typeof setInterval> | undefined;
    const send = (msg: ServerMessage) => !closed && onMessage(msg);

    const shutdown = () => {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      clearInterval(ticker);
      unsubscribe();
      onClose();
    };

    const scenario = getScenario();
    const timer = setTimeout(
      () => {
        if (scenario.socketFails) return shutdown();
        onOpen();
        send({ type: 'upstream', connected: scenario.upstream });
        ticker = setInterval(() => {
          const s = getScenario();
          if (s.phase !== 'OPEN' || !s.upstream || symbols.length === 0) return;
          for (let i = 0; i < Math.min(TICKS_PER_INTERVAL, symbols.length); i++) {
            const symbol = symbols[Math.floor(Math.random() * symbols.length)]!;
            const price = tickPrice(symbol);
            if (price) send({ type: 'price', price });
          }
        }, TICK_MS);
      },
      scenario.socketFails ? FAIL_DELAY_MS : OPEN_DELAY_MS,
    );
    const unsubscribe = subscribeScenario(shutdown);

    return {
      send(data) {
        const msg = ClientMessage.safeParse(data);
        if (!msg.success) return;
        const { detail, visible } = msg.data;
        const all = [...(detail ? [detail] : []), ...visible];
        symbols = [...new Set(all)].slice(0, MAX_VISIBLE_SYMBOLS + 1);
      },
      close: shutdown,
    };
  },
};
