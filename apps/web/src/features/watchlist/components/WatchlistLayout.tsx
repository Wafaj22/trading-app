import { Plus } from 'lucide-react';
import type { ReactNode, Ref } from 'react';
import { ConnectionBadge } from '@/components/domain/ConnectionBadge';
import { ConnectionBanner } from '@/components/domain/ConnectionBanner';
import { MarketPill } from '@/components/domain/MarketPill';
import { IconButton } from '@/components/shared/IconButton';
import { Logo } from '@/components/shared/Logo';
import { ScreenScaffold } from '@/components/shared/ScreenScaffold';
import { TopBar } from '@/components/shared/TopBar';
import type { ConnectionState, MarketStatusVM } from '@/mappers';

type WatchlistLayoutProps = {
  title: string;
  addLabel: string;
  onAdd: () => void;
  market?: MarketStatusVM;
  connection: ConnectionState;
  /** Connection banner to show, or null for none. */
  banner: Exclude<ConnectionState, 'live'> | null;
  /** Time of the last prices, for the offline banner. */
  lastUpdatedText?: string;
  scrollRef?: Ref<HTMLDivElement>;
  /** Count, list, skeleton, error or empty state. */
  children: ReactNode;
};

/** Watchlist screen (Watchlist.dc.html): centred logo top bar, status row, list. */
export function WatchlistLayout({
  title,
  addLabel,
  onAdd,
  market,
  connection,
  banner,
  lastUpdatedText,
  scrollRef,
  children,
}: WatchlistLayoutProps) {
  return (
    <ScreenScaffold
      tabBarSpace
      scrollRef={scrollRef}
      topBar={
        <TopBar
          title={
            <h1>
              <Logo />
              <span className="sr-only">{title}</span>
            </h1>
          }
          trailing={
            <IconButton aria-label={addLabel} onClick={onAdd}>
              <Plus aria-hidden="true" />
            </IconButton>
          }
        >
          {market && (
            <>
              <MarketPill market={market} glass />
              {market.subText && (
                <span className="min-w-0 truncate text-caption text-fg-secondary tabular-nums">
                  {market.subText}
                </span>
              )}
            </>
          )}
          <ConnectionBadge state={connection} glass className="ml-auto" />
        </TopBar>
      }
      overlay={
        banner && (
          <ConnectionBanner
            state={banner}
            lastUpdatedText={lastUpdatedText}
            className="absolute inset-x-5 bottom-tab-bar z-20"
          />
        )
      }
    >
      {children}
    </ScreenScaffold>
  );
}
