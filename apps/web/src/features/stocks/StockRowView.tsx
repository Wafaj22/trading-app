import type { MarketPhase, StockListItem } from '@trading/contracts';
import { StockRow } from '@/components/domain/StockRow';
import { RouterLink } from '@/features/shell/RouterLink';
import { routes } from '@/features/shell/routes';
import { useStockRow } from './hooks/useStockRow';

type StockRowViewProps = {
  item: StockListItem;
  market: MarketPhase;
  starred: boolean;
  starDisabled: boolean;
  onToggleStar: (item: StockListItem, add: boolean) => void;
};

/** One list row with its live price. */
export function StockRowView({
  item,
  market,
  starred,
  starDisabled,
  onToggleStar,
}: StockRowViewProps) {
  const { row, flash } = useStockRow(item, market);
  return (
    <StockRow
      row={row}
      href={routes.stock(item.symbol)}
      linkComponent={RouterLink}
      starred={starred}
      starDisabled={starDisabled}
      onToggleStar={() => onToggleStar(item, !starred)}
      flash={flash}
    />
  );
}
