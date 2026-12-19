import { WifiOff } from 'lucide-react';
import { StatusPill } from '@/components/shared/StatusPill';
import type { ConnectionState } from '@/view-models/connection';

const CONFIG = {
  live: { tone: 'success', indicator: 'pulse', label: 'Live' },
  connecting: { tone: 'warning', indicator: 'spinner', label: 'Connecting…' },
  offline: { tone: 'danger', indicator: <WifiOff />, label: 'Offline' },
} as const;

type ConnectionBadgeProps = {
  state: ConnectionState;
  /** Glass blur; only in the top bar. */
  glass?: boolean;
  className?: string;
};

/** Price feed status: Live, Connecting… or Offline. */
export function ConnectionBadge({ state, glass, className }: ConnectionBadgeProps) {
  const { tone, indicator, label } = CONFIG[state];
  return (
    <StatusPill role="status" tone={tone} indicator={indicator} glass={glass} className={className}>
      {label}
    </StatusPill>
  );
}
