import { SearchX } from 'lucide-react';
import { ScreenPlaceholder } from '@/features/shell/components/ScreenPlaceholder';
import { useStockRoute } from './hooks/useStockRoute';

/** Stock detail (step 11); unknown symbols show the not-found state. */
export function StockDetailView() {
  const { symbol, range, notFound } = useStockRoute();
  if (notFound) {
    return (
      <ScreenPlaceholder
        title="Stock not found"
        description={`No stock with the symbol ${symbol}.`}
        icon={<SearchX />}
        tabBarSpace
      />
    );
  }
  return (
    <ScreenPlaceholder
      title={symbol}
      description={`Range ${range}. Coming in step 11.`}
      tabBarSpace
    />
  );
}
