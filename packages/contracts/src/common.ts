import { z } from 'zod';

/** Epoch milliseconds. */
export const EpochMs = z.number().int();

/** Ticker symbol, e.g. "AAPL", "BRK.B". */
export const TickerSymbol = z.string().min(1);

export const ApiError = z.object({ code: z.string(), message: z.string() });
export type ApiError = z.infer<typeof ApiError>;

/** Search text: letters, digits, spaces and . , & ' - (e.g. "BRK.B", "AT&T"). */
export const SEARCH_QUERY_PATTERN = /^[a-z0-9 .,&'-]*$/i;

/** Whether `q` (trimmed) can be sent as a stock search. */
export function isValidSearchQuery(q: string): boolean {
  return SEARCH_QUERY_PATTERN.test(q.trim());
}
