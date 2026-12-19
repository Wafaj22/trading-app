import type { MarketPhase, StockPrice } from '@trading/contracts';
import {
  changeTone,
  formatAsOf,
  formatLastClose,
  formatPrice,
  formatSignedPercent,
  formatSignedPrice,
  isPresent,
  MISSING,
  type Tone,
} from '@trading/shared-domain';
import { display, type DisplayText } from './display';

export const PRICE_SOURCE = 'IEX';

export type PriceSummaryVM = {
  priceText: DisplayText;
  changeText: DisplayText;
  changePercentText: DisplayText;
  tone: Tone;
  /** "As of 3:42 PM ET · Source: IEX" or "Last close · Wed, Dec 17, 4:00 PM ET · Source: IEX". */
  timeText: DisplayText;
};

export function toPriceSummaryVM(price: StockPrice | null, market: MarketPhase): PriceSummaryVM {
  const hasPrice = isPresent(price?.price);
  const change = hasPrice ? price?.change : null;
  const pct = hasPrice ? price?.changePercent : null;
  const time =
    market === 'CLOSED'
      ? formatLastClose(price?.lastCloseAt, { withTime: true })
      : formatAsOf(price?.updatedAt);

  return {
    priceText: display(formatPrice(price?.price)),
    changeText: display(formatSignedPrice(change, price?.price)),
    changePercentText: display(formatSignedPercent(pct)),
    tone: changeTone(pct ?? change),
    timeText: display(time === MISSING ? time : `${time} · Source: ${PRICE_SOURCE}`),
  };
}
