import type { MarketPhase } from '@trading/contracts';

/** Endpoints a scenario can make fail with a 500. */
export type FailingEndpoint = 'listStocks' | 'getStock' | 'getStockMetrics' | 'getStockHistory';

export type Scenario = {
  phase: MarketPhase;
  /** Upstream price feed connected (socket `upstream` message). */
  upstream: boolean;
  /** The socket never opens; the client keeps reconnecting. */
  socketFails: boolean;
  emptyWatchlist: boolean;
  noLinkedDevices: boolean;
  /** Extra delay on every HTTP response. */
  latencyMs: number;
  failing: FailingEndpoint[];
  /** Some metrics are null (DetailPartial). */
  partialMetrics: boolean;
  /** Empty chart history (DetailNoData). */
  noHistory: boolean;
};

const BASE: Scenario = {
  phase: 'OPEN',
  upstream: true,
  socketFails: false,
  emptyWatchlist: false,
  noLinkedDevices: false,
  latencyMs: 250,
  failing: [],
  partialMetrics: false,
  noHistory: false,
};

export const SCENARIO_PRESETS = [
  { id: 'default', label: 'Default (market open)', scenario: BASE },
  { id: 'closed', label: 'Market closed', scenario: { ...BASE, phase: 'CLOSED' } },
  { id: 'pre', label: 'Pre-market', scenario: { ...BASE, phase: 'PRE' } },
  { id: 'after', label: 'After hours', scenario: { ...BASE, phase: 'AFTER' } },
  { id: 'upstream-down', label: 'Upstream down', scenario: { ...BASE, upstream: false } },
  { id: 'reconnecting', label: 'Socket reconnecting', scenario: { ...BASE, socketFails: true } },
  { id: 'empty-watchlist', label: 'Empty watchlist', scenario: { ...BASE, emptyWatchlist: true } },
  { id: 'no-devices', label: 'No linked devices', scenario: { ...BASE, noLinkedDevices: true } },
  { id: 'slow', label: 'Slow network (3 s)', scenario: { ...BASE, latencyMs: 3_000 } },
  { id: 'list-error', label: 'List error', scenario: { ...BASE, failing: ['listStocks'] } },
  {
    id: 'detail-error',
    label: 'Detail error',
    scenario: { ...BASE, failing: ['getStock', 'getStockMetrics', 'getStockHistory'] },
  },
  { id: 'partial-metrics', label: 'Partial metrics', scenario: { ...BASE, partialMetrics: true } },
  {
    id: 'no-history',
    label: 'No history',
    scenario: { ...BASE, noHistory: true, failing: ['getStockMetrics'] },
  },
] as const satisfies readonly { id: string; label: string; scenario: Scenario }[];

export type ScenarioId = (typeof SCENARIO_PRESETS)[number]['id'];

const STORAGE_KEY = 'trading:mock:scenario';

function load(): ScenarioId {
  try {
    const id = localStorage.getItem(STORAGE_KEY);
    if (SCENARIO_PRESETS.some((p) => p.id === id)) return id as ScenarioId;
  } catch {
    // Storage unavailable.
  }
  return 'default';
}

let activeId: ScenarioId = load();
const listeners = new Set<() => void>();

export function getScenarioId(): ScenarioId {
  return activeId;
}

export function getScenario(): Scenario {
  return SCENARIO_PRESETS.find((p) => p.id === activeId)?.scenario ?? BASE;
}

/** Switch preset (kept across reloads); listeners run so the socket can reconnect. */
export function setScenario(id: ScenarioId): void {
  activeId = id;
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Ignore.
  }
  listeners.forEach((l) => l());
}

export function subscribeScenario(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
