import type { Transport } from '@/core/transport';
import { handleRequest } from './server';
import { mockSocketTransport } from './socket';

export { SCENARIO_PRESETS, getScenarioId, setScenario, subscribeScenario } from './scenarios';
export type { ScenarioId } from './scenarios';
export { mockStorage } from './storage';

export const mockTransport: Transport = {
  http: { request: handleRequest },
  socket: mockSocketTransport,
};
