import type { MarketPhase, MarketStatus } from '@trading/contracts';
import { isPresent } from './missing';
import { formatMarketTime, formatMarketWeekday } from './time';

export type MarketStatusVM = {
  phase: MarketPhase;
  /** "Market open". */
  label: string;
  /** "Closes 4:00 PM ET"; empty when the next change is unknown. */
  subText: string;
};

const COPY: Record<MarketPhase, { label: string; verb: string }> = {
  OPEN: { label: 'Market open', verb: 'Closes' },
  PRE: { label: 'Pre-market', verb: 'Opens' },
  AFTER: { label: 'After hours', verb: 'Ends' },
  CLOSED: { label: 'Market closed', verb: 'Opens' },
};

export function toMarketStatusVM(status: MarketStatus): MarketStatusVM {
  const { label, verb } = COPY[status.phase];
  const at = status.nextChangeAt;
  const when = !isPresent(at)
    ? ''
    : status.phase === 'CLOSED'
      ? `${formatMarketWeekday(at)} ${formatMarketTime(at)}`
      : formatMarketTime(at);
  return { phase: status.phase, label, subText: when && `${verb} ${when}` };
}
