import { useDevCrash } from '@/hooks/useDevCrash';
import { LightweightPriceChart } from './components/LightweightPriceChart';
import type { ChartVM } from './mappers/chart';

/** The price chart (dev: lets the scenario panel crash only the chart). */
export function ChartView({ chart }: { chart: ChartVM }) {
  useDevCrash('chart');
  return <LightweightPriceChart chart={chart} />;
}
