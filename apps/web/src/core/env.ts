export type DataSource = 'mock' | 'api';

/** `VITE_DATA_SOURCE` (default `mock`), `VITE_API_URL`, `VITE_WS_URL`. */
export const env = {
  dataSource: (import.meta.env.VITE_DATA_SOURCE === 'api' ? 'api' : 'mock') as DataSource,
  apiUrl: (import.meta.env.VITE_API_URL as string | undefined) ?? '',
  wsUrl:
    (import.meta.env.VITE_WS_URL as string | undefined) ??
    `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`,
};
