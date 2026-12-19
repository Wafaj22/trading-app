import type { ReactNode } from 'react';
import { ScreenScaffold } from '@/components/shared/ScreenScaffold';

type StockDetailLayoutProps = {
  header: ReactNode;
  /** PriceSummary price part, or its skeleton. */
  price?: ReactNode;
  /** Chart, chart skeleton or chart empty/error panel. */
  chart?: ReactNode;
  rangeSelector?: ReactNode;
  /** KeyStats, its skeleton or its error. */
  stats?: ReactNode;
  /** Floating banners. */
  overlay?: ReactNode;
};

/** Screen frame of the stock detail (Detail.dc.html): header, price, chart, range, stats. */
export function StockDetailLayout({
  header,
  price,
  chart,
  rangeSelector,
  stats,
  overlay,
}: StockDetailLayoutProps) {
  return (
    <ScreenScaffold tabBarSpace overlay={overlay}>
      {header}
      {price}
      {chart}
      {rangeSelector && <div className="px-5 pt-2 pb-3">{rangeSelector}</div>}
      {stats && <div className="pb-6">{stats}</div>}
    </ScreenScaffold>
  );
}
