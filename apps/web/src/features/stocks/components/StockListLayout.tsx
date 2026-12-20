import { Search } from 'lucide-react';
import type { ReactNode, Ref } from 'react';
import { ConnectionBadge } from '@/components/domain/ConnectionBadge';
import { ConnectionBanner } from '@/components/domain/ConnectionBanner';
import { MarketPill } from '@/components/domain/MarketPill';
import { IconButton } from '@/components/shared/IconButton';
import { Logo } from '@/components/shared/Logo';
import { ScreenScaffold } from '@/components/shared/ScreenScaffold';
import { TopBar } from '@/components/shared/TopBar';
import { SectionHeader } from '@/components/shared/SectionHeader';
import type { ConnectionState, MarketStatusVM } from '@/mappers';
import { ExchangeFilter } from './ExchangeFilter';

type StockListLayoutProps<T extends string> = {
  title: string;
  searchLabel: string;
  onSearch: () => void;
  market?: MarketStatusVM;
  connection: ConnectionState;
  /** Connection banner to show, or null for none. */
  banner: Exclude<ConnectionState, 'live'> | null;
  /** Time of the last prices, for the offline banner. */
  lastUpdatedText?: string;
  sectionTitle: string;
  sectionMeta: string;
  exchanges: readonly { value: T; label: string }[];
  exchange: T;
  onExchangeChange: (value: T) => void;
  scrollRef?: Ref<HTMLDivElement>;
  /** List, skeleton, error or empty state. */
  children: ReactNode;
};

/** Stock list screen (Main.dc.html, MainLoading.dc.html): top bar, section, filter, list. */
export function StockListLayout<T extends string>({
  title,
  searchLabel,
  onSearch,
  market,
  connection,
  banner,
  lastUpdatedText,
  sectionTitle,
  sectionMeta,
  exchanges,
  exchange,
  onExchangeChange,
  scrollRef,
  children,
}: StockListLayoutProps<T>) {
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
            <IconButton aria-label={searchLabel} onClick={onSearch}>
              <Search aria-hidden="true" />
            </IconButton>
          }
        >
          {market && (
            <>
              <MarketPill market={market} glass />
              {market.subText && (
                <span className="text-caption text-fg-tertiary tabular-nums">{market.subText}</span>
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
      <SectionHeader title={sectionTitle} trailing={sectionMeta} />
      <ExchangeFilter
        options={exchanges}
        value={exchange}
        onValueChange={onExchangeChange}
        className="px-5 pb-2"
      />
      {children}
    </ScreenScaffold>
  );
}
