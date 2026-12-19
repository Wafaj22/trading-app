import type { MarketPhase, StockListItem } from '@trading/contracts';
import { useMemo, useRef } from 'react';
import type { PriceFlash } from '@/components/domain/StockRow';
import { isNewer, usePrice } from '@/stores/price-store';
import { toStockRowVM, type StockRowVM } from '@/view-models';

/** Row view model from the list item and the latest live price; flashes on a live change. */
export function useStockRow(
  item: StockListItem,
  market: MarketPhase,
): { row: StockRowVM; flash: PriceFlash | undefined } {
  const live = usePrice(item.symbol);
  const price = live && (!item.price || isNewer(live, item.price)) ? live : item.price;
  const row = useMemo(() => toStockRowVM(item, price, market), [item, price, market]);

  const prev = useRef<{ value: number | null; flash: PriceFlash | undefined }>({
    value: price?.price ?? null,
    flash: undefined,
  });
  const value = price?.price ?? null;
  if (value !== prev.current.value) {
    const before = prev.current.value;
    prev.current = {
      value,
      flash: before === null || value === null ? undefined : value > before ? 'up' : 'down',
    };
  }
  return { row, flash: prev.current.flash };
}
