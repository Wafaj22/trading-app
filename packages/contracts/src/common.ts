import { z } from 'zod';

/** Epoch milliseconds. */
export const EpochMs = z.number().int();

/** Ticker symbol, e.g. "AAPL", "BRK.B". */
export const TickerSymbol = z.string().min(1);

export const ApiError = z.object({ code: z.string(), message: z.string() });
export type ApiError = z.infer<typeof ApiError>;
