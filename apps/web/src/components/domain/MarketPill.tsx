import type { MarketPhase } from '@trading/contracts';
import { StatusPill } from '@/components/shared/StatusPill';
import type { MarketStatusVM } from '@/view-models';

const TONE = {
  OPEN: 'success',
  PRE: 'warning',
  AFTER: 'accent',
  CLOSED: 'neutral',
} as const satisfies Record<MarketPhase, string>;

type MarketPillProps = {
  market: Pick<MarketStatusVM, 'phase' | 'label'>;
  /** Glass blur; only in the top bar. */
  glass?: boolean;
  className?: string;
};

/** Market session: open, pre-market, after hours or closed. */
export function MarketPill({ market, glass, className }: MarketPillProps) {
  return (
    <StatusPill tone={TONE[market.phase]} glass={glass} className={className}>
      {market.label}
    </StatusPill>
  );
}
