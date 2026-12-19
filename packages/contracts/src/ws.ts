import { z } from 'zod';
import { TickerSymbol } from './common';
import { StockPrice } from './stocks';

export const MAX_VISIBLE_SYMBOLS = 30;

export const SubscribeVisibleMessage = z.object({
  type: z.literal('subscribe.visible'),
  detail: TickerSymbol.nullable(),
  visible: z.array(TickerSymbol).max(MAX_VISIBLE_SYMBOLS),
});
export const ClientMessage = z.discriminatedUnion('type', [SubscribeVisibleMessage]);
export type ClientMessage = z.infer<typeof ClientMessage>;

export const PriceMessage = z.object({ type: z.literal('price'), price: StockPrice });
export const UpstreamMessage = z.object({ type: z.literal('upstream'), connected: z.boolean() });
export const ServerMessage = z.discriminatedUnion('type', [PriceMessage, UpstreamMessage]);
export type ServerMessage = z.infer<typeof ServerMessage>;
