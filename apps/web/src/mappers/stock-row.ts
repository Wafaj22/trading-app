import type { MarketPhase, Stock, StockPrice } from '@trading/contracts';
import { avatarTintIndex } from './avatar';
import { display, isPresent, type DisplayText } from './missing';
import {
  changeTone,
  formatCompact,
  formatPrice,
  formatSignedPercent,
  formatSignedPrice,
  type Tone,
} from './numbers';
import { formatLastClose } from './time';

export type StockRowVM = {
  symbol: string;
  name: string;
  exchange: string;
  priceText: DisplayText;
  changeText: DisplayText;
  /** Signed dollar change: "+2.16", "−4.35" or "—". */
  changeAbsText: DisplayText;
  tone: Tone;
  /** "Vol 48.2M", or when closed "Last close · Wed, Dec 17 · Vol 48.2M". */
  metaText: string;
  avatarIndex: number;
  /** Full row label for screen readers. */
  priceLabel: string;
};

export function toStockRowVM(
  stock: Stock,
  price: StockPrice | null,
  market: MarketPhase,
): StockRowVM {
  const hasPrice = isPresent(price?.price);
  // Without a price the change means nothing: show "—" and stay flat.
  const pct = hasPrice ? price?.changePercent : null;
  const priceText = display(formatPrice(price?.price));
  const changeText = display(formatSignedPercent(pct));
  const changeAbsText = display(formatSignedPrice(hasPrice ? price?.change : null, price?.price));
  const tone = changeTone(pct);

  const vol = `Vol ${formatCompact(price?.volume)}`;
  const metaText =
    market === 'CLOSED' && isPresent(price?.lastCloseAt)
      ? `${formatLastClose(price.lastCloseAt)} · ${vol}`
      : vol;

  const priceLabel = hasPrice
    ? `${stock.name}, ${priceText.text} dollars, ${
        tone === 'flat'
          ? 'unchanged'
          : `${tone === 'gain' ? 'up' : 'down'} ${changeText.text.slice(1)}`
      }`
    : `${stock.name}, price not available`;

  return {
    symbol: stock.symbol,
    name: stock.name,
    exchange: stock.exchange,
    priceText,
    changeText,
    changeAbsText,
    tone,
    metaText,
    avatarIndex: avatarTintIndex(stock.symbol),
    priceLabel,
  };
}

/** Where live prices come from; shown next to price times. */
export const PRICE_SOURCE = 'IEX';
