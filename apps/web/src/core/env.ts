type DataSource = 'mock' | 'api';

const wsOrigin = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`;

/**
 * `VITE_DATA_SOURCE` (default `mock`), `VITE_API_URL`, `VITE_WS_URL`.
 * Empty URLs mean same origin (`/api`, `/ws`): the Vite proxy in dev, nginx in Docker.
 * Mobile builds set them to the API's address.
 */
export const env = {
  dataSource: (import.meta.env.VITE_DATA_SOURCE === 'api' ? 'api' : 'mock') as DataSource,
  apiUrl: (import.meta.env.VITE_API_URL as string | undefined) || '',
  wsUrl: (import.meta.env.VITE_WS_URL as string | undefined) || `${wsOrigin}/ws`,
};
