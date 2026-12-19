import type { MarketPhase, StockPrice } from '@trading/contracts';
import {
  changeTone,
  formatAsOf,
  formatMarketTime,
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

function lastUpdated(ms: number | null | undefined): string {
  const time = formatMarketTime(ms);
  return time === MISSING ? time : `Last updated ${time}`;
}

export type PriceSummaryVM = {
  priceText: DisplayText;
  /** Currency code from the price ("USD"); empty when there is no price. */
  currency: string;
  changeText: DisplayText;
  changePercentText: DisplayText;
  tone: Tone;
  /**
   * "As of 3:42 PM ET · Source: IEX", "Last updated 3:42 PM ET · Source: IEX" (offline)
   * or "Last close · Wed, Dec 17, 4:00 PM ET · Source: IEX".
   */
  timeText: DisplayText;
};

export function toPriceSummaryVM(
  price: StockPrice | null,
  market: MarketPhase,
  { offline = false }: { offline?: boolean } = {},
): PriceSummaryVM {
  const hasPrice = isPresent(price?.price);
  const change = hasPrice ? price?.change : null;
  const pct = hasPrice ? price?.changePercent : null;
  const time =
    market === 'CLOSED'
      ? formatLastClose(price?.lastCloseAt, { withTime: true })
      : offline
        ? lastUpdated(price?.updatedAt)
        : formatAsOf(price?.updatedAt);

  return {
    priceText: display(formatPrice(price?.price)),
    currency: hasPrice ? (price?.currency ?? '') : '',
    changeText: display(formatSignedPrice(change, price?.price)),
    changePercentText: display(formatSignedPercent(pct)),
    tone: changeTone(pct ?? change),
    timeText: display(time === MISSING ? time : `${time} · Source: ${PRICE_SOURCE}`),
  };
}
