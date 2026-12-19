import { env } from './env';

export type HttpRequest = {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  /** Path with params filled in, e.g. `/api/stocks/AAPL`. */
  path: string;
  query?: Record<string, string>;
  body?: unknown;
  headers: Record<string, string>;
};
export type HttpResponse = { status: number; body: unknown };

export type HttpTransport = { request(req: HttpRequest): Promise<HttpResponse> };

export type SocketHandlers = {
  onOpen(): void;
  onMessage(data: unknown): void;
  onClose(): void;
};
export type SocketConnection = { send(data: unknown): void; close(): void };
export type SocketTransport = { connect(handlers: SocketHandlers): SocketConnection };

export type Transport = { http: HttpTransport; socket: SocketTransport };

const fetchTransport: HttpTransport = {
  async request({ method, path, query, body, headers }) {
    const qs = query && Object.keys(query).length ? `?${new URLSearchParams(query)}` : '';
    const res = await fetch(`${env.apiUrl}${path}${qs}`, {
      method,
      headers: body === undefined ? headers : { ...headers, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
  },
};

const browserSocketTransport: SocketTransport = {
  connect({ onOpen, onMessage, onClose }) {
    const ws = new WebSocket(env.wsUrl);
    ws.onopen = onOpen;
    ws.onclose = onClose;
    ws.onmessage = (event) => {
      try {
        onMessage(JSON.parse(String(event.data)));
      } catch {
        // Ignore frames that are not JSON.
      }
    };
    return {
      send: (data) => ws.readyState === WebSocket.OPEN && ws.send(JSON.stringify(data)),
      close: () => {
        ws.onclose = null;
        ws.close();
        onClose();
      },
    };
  },
};

/** Mock source, loaded on first use so `api` builds leave `mocks/` out of the main chunk. */
let mockModule: Promise<typeof import('@/mocks')> | null = null;
const loadMocks = () => (mockModule ??= import('@/mocks'));

const lazyMockTransport: Transport = {
  http: { request: async (req) => (await loadMocks()).mockTransport.http.request(req) },
  socket: {
    connect(handlers) {
      let conn: SocketConnection | null = null;
      let closed = false;
      void loadMocks().then(({ mockTransport }) => {
        if (!closed) conn = mockTransport.socket.connect(handlers);
      });
      return {
        send: (data) => conn?.send(data),
        close: () => {
          if (conn) return conn.close();
          if (closed) return;
          closed = true;
          handlers.onClose();
        },
      };
    },
  },
};

let current: Transport =
  env.dataSource === 'api'
    ? { http: fetchTransport, socket: browserSocketTransport }
    : lazyMockTransport;

export function getTransport(): Transport {
  return current;
}

/** Swap the transport (mock source, tests). */
export function setTransport(transport: Transport): void {
  current = transport;
}
