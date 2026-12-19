import { useState, type ReactNode } from 'react';
import type {
  Candle,
  Device,
  StockListItem,
  StockMetrics,
  StockPrice,
  TimeRange,
} from '@trading/contracts';
import { VirtualList } from '@/components/shared/VirtualList';
import { Button } from '@/components/ui/button';
import { KeyStats } from '@/features/detail/components/KeyStats';
import { LightweightPriceChart } from '@/features/detail/components/LightweightPriceChart';
import { PriceSummaryHeader, PriceSummaryPrice } from '@/features/detail/components/PriceSummary';
import { RangeBar } from '@/features/detail/components/RangeBar';
import { RangeSelector } from '@/features/detail/components/RangeSelector';
import { ChartMessage } from '@/features/detail/components/ChartMessage';
import { ChartSkeleton, KeyStatsSkeleton } from '@/features/detail/components/StockDetailSkeleton';
import { StockNotFound } from '@/features/detail/components/StockNotFound';
import { DeviceIdCard } from '@/features/profile/components/DeviceIdCard';
import { LinkDeviceForm } from '@/features/profile/components/LinkDeviceForm';
import { LinkedDeviceRow } from '@/features/profile/components/LinkedDeviceRow';
import { LinkedDevicesSection } from '@/features/profile/components/LinkedDevicesSection';
import { UnlinkSheet } from '@/features/profile/components/UnlinkSheet';
import { ProfileCard } from '@/features/profile/components/ProfileCard';
import { ProfileHeader } from '@/features/profile/components/ProfileHeader';
import { SearchFilters } from '@/features/search/components/SearchFilters';
import { SearchEmpty } from '@/features/search/components/SearchEmpty';
import { SearchHint } from '@/features/search/components/SearchHint';
import { SearchResultRow } from '@/features/search/components/SearchResultRow';
import { LoadingBar } from '@/features/splash/components/LoadingBar';
import { SplashLogo } from '@/features/splash/components/SplashLogo';
import { ExchangeFilter } from '@/features/stocks/components/ExchangeFilter';
import { ListFooter } from '@/features/stocks/components/ListFooter';
import { WatchlistEmpty } from '@/features/watchlist/components/WatchlistEmpty';
import {
  linkDeviceErrorText,
  toChartVM,
  toDeviceIdVM,
  toKeyStatsVM,
  toLinkedDevicesVM,
  toPriceSummaryVM,
  toProfileHeaderVM,
  toRangeBarVM,
  toSearchEmptyVM,
  toSearchFiltersVM,
  toSearchResultVM,
  type LinkDeviceError,
  type SearchFilterState,
  type SearchFlag,
} from '@/view-models';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-label font-semibold text-fg-secondary uppercase">{title}</h2>
      {children}
    </section>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <div className="text-caption text-fg-tertiary">{children}</div>;
}

// Gallery inputs in contract shape, run through the real view models.
const T_342 = Date.UTC(2025, 11, 17, 20, 42);
const T_400 = Date.UTC(2025, 11, 17, 21, 0);

const nvdaPrice: StockPrice = {
  symbol: 'NVDA',
  currency: 'USD',
  price: 137.77,
  previousClose: 123.28,
  change: 14.49,
  changePercent: 11.75,
  volume: 284_600_000,
  updatedAt: T_342,
  lastCloseAt: T_400,
};

const metrics: StockMetrics = {
  marketCapitalization: 3.31e12,
  peTTM: 54.2,
  epsTTM: 2.54,
  pbAnnual: 49.8,
  weekHigh52: 153.13,
  weekLow52: 86.62,
  weekPriceReturnDaily52: 58.4,
  beta: 1.71,
  tenDayAverageTradingVolume: 284.6e6,
  threeMonthAverageTradingVolume: 246.2e6,
  dividendYieldIndicatedAnnual: 0.03,
  netProfitMarginTTM: 55.8,
};
const partialMetrics: StockMetrics = {
  ...metrics,
  pbAnnual: null,
  weekPriceReturnDaily52: null,
  threeMonthAverageTradingVolume: null,
  dividendYieldIndicatedAnnual: null,
  netProfitMarginTTM: null,
};

// 1D: 9:30–4:00 ET every 5 minutes, a wobbly trend up or down.
const OPEN_S = Date.UTC(2025, 11, 17, 14, 30) / 1000;
function candles(drift: number): Candle[] {
  return Array.from({ length: 79 }, (_, i) => {
    const c = 125 + drift * i + Math.sin(i / 3) * 2;
    return { t: OPEN_S + i * 300, o: c, h: c + 0.5, l: c - 0.5, c };
  });
}
const charts = {
  gain: toChartVM('NVDA', candles(0.16), '1D'),
  loss: toChartVM('NVDA', candles(-0.12), '1D'),
};

const item = (
  symbol: string,
  name: string,
  exchange: string,
  p: number | null,
  flags: Partial<StockListItem> = {},
): StockListItem => ({
  symbol,
  name,
  exchange,
  tradable: true,
  fractionable: true,
  shortable: true,
  marginable: true,
  ...flags,
  price: p === null ? null : { ...nvdaPrice, symbol, price: p },
});
const results = [
  item('AAPL', 'Apple Inc.', 'NASDAQ', 328.73),
  item('KO', 'The Coca-Cola Company', 'NYSE', 70.12, {
    tradable: true,
    shortable: true,
    fractionable: true,
    marginable: true,
  }),
  item('GME', 'GameStop Corp.', 'NYSE', 24.1, { shortable: false, marginable: false }),
  item('BRK.A', 'Berkshire Hathaway Inc.', 'NYSE', 702_310, {
    fractionable: false,
    shortable: false,
    marginable: false,
  }),
  item('XYZ', 'Delisted Example Corp.', 'AMEX', null, {
    tradable: false,
    fractionable: false,
    shortable: false,
    marginable: false,
  }),
].map(toSearchResultVM);

const device = (deviceId: string, deviceName: string, day: number): Device => ({
  deviceId,
  deviceName,
  platform: 'ios',
  createdAt: Date.UTC(2025, 11, day, 17),
});
const devices = {
  thisDevice: device('7F3K-92QD', 'iPhone', 1),
  linked: [device('B41M-X8TE', 'iPad', 16), device('Q9ZP-30LC', 'Web browser', 9)],
  watchlistCount: 3,
};

const EXCHANGES = [
  { value: 'all', label: 'All' },
  { value: 'NASDAQ', label: 'NASDAQ' },
  { value: 'NYSE', label: 'NYSE' },
  { value: 'ARCA', label: 'ARCA' },
];

const ERRORS: { variant: LinkDeviceError; id: string }[] = [
  { variant: 'empty', id: '' },
  { variant: 'not-found', id: 'Z9Z9-0000' },
  { variant: 'own-id', id: '7F3K-92QD' },
];

const listItems = Array.from({ length: 200 }, (_, i) => `Row ${i + 1}`);

export function FeatureGallery() {
  const [exchange, setExchange] = useState('all');
  const [range, setRange] = useState<TimeRange>('1D');
  const [starred, setStarred] = useState(true);
  const [filters, setFilters] = useState<SearchFilterState>({ exchange: 'All', flags: [] });
  const [added, setAdded] = useState<Record<string, boolean>>({ AAPL: true });
  const [copied, setCopied] = useState(false);
  const [linkId, setLinkId] = useState('');
  const [splashKey, setSplashKey] = useState(0);

  const toggleFlag = (f: SearchFlag) =>
    setFilters((s) => ({
      ...s,
      flags: s.flags.includes(f) ? s.flags.filter((x) => x !== f) : [...s.flags, f],
    }));

  return (
    <>
      <h1 className="text-heading font-bold">Feature components</h1>

      <Section title="ExchangeFilter">
        <ExchangeFilter options={EXCHANGES} value={exchange} onValueChange={setExchange} />
      </Section>

      <Section title="EmptyState (watchlist)">
        <WatchlistEmpty
          title="Your watchlist is empty"
          description="Tap the star on any stock to follow its price here. Your list syncs to linked devices."
          actionLabel="Search stocks"
          onAction={() => {}}
        />
      </Section>
      <Section title="ListFooter (loading, end, error)">
        <ListFooter state="loading" text="Loading more…" />
        <ListFooter state="end" text="End of list" />
        <ListFooter state="error" text="Couldn’t load more." onRetry={() => {}} />
      </Section>

      <Section title="VirtualList (200 rows)">
        <div className="flex h-60 flex-col rounded-md border border-border">
          <VirtualList
            items={listItems}
            getKey={(s) => s}
            estimateSize={44}
            aria-label="Gallery rows"
            renderItem={(s) => <div className="border-b border-border px-4 py-3">{s}</div>}
            footer={<ListFooter state="end" text="End of list" />}
          />
        </div>
      </Section>

      <Section title="PriceSummary (header, price)">
        <div className="rounded-lg bg-surface">
          <PriceSummaryHeader
            symbol="NVDA"
            name="NVIDIA Corporation"
            exchange="NASDAQ"
            starred={starred}
            onToggleStar={() => setStarred((v) => !v)}
            onBack={() => {}}
          />
          <PriceSummaryPrice
            price={toPriceSummaryVM(nvdaPrice, 'OPEN')}
            market={{ phase: 'OPEN', label: 'Market open' }}
            connection="live"
          />
          <Label>closed, offline</Label>
          <PriceSummaryPrice
            price={toPriceSummaryVM(
              { ...nvdaPrice, change: -4.35, changePercent: -3.06 },
              'CLOSED',
            )}
            market={{ phase: 'CLOSED', label: 'Market closed' }}
            connection="offline"
          />
          <Label>no price</Label>
          <PriceSummaryPrice
            price={toPriceSummaryVM(null, 'OPEN')}
            market={{ phase: 'PRE', label: 'Pre-market' }}
            connection="connecting"
          />
        </div>
      </Section>

      <Section title="LightweightPriceChart (gain, loss)">
        <LightweightPriceChart chart={charts.gain} />
        <LightweightPriceChart chart={charts.loss} />
      </Section>

      <Section title="ChartMessage (empty, error), ChartSkeleton">
        <ChartMessage
          variant="empty"
          title="No price history for this range"
          description="There isn’t enough trading history to draw this range yet."
        />
        <ChartMessage
          variant="error"
          title="Couldn’t load the chart"
          description="Check your connection and try again."
          retryLabel="Try again"
          onRetry={() => {}}
        />
        <ChartSkeleton />
      </Section>

      <Section title="KeyStatsSkeleton">
        <KeyStatsSkeleton label="Loading key stats" />
      </Section>

      <Section title="StockNotFound">
        <div className="h-120 overflow-hidden rounded-lg border border-border">
          <StockNotFound
            symbol="ZZQX"
            title="Stock not found"
            before="We couldn’t find "
            after=". Check the symbol, or search the stock list."
            actionLabel="Back to Stocks"
            actionHref="#"
            backLabel="Back"
            onBack={() => {}}
          />
        </div>
      </Section>

      <Section title="RangeSelector">
        <RangeSelector value={range} onValueChange={setRange} />
      </Section>

      <Section title="RangeBar (value, missing)">
        <RangeBar range={toRangeBarVM(metrics, 137.77)} />
        <RangeBar range={toRangeBarVM(partialMetrics, null)} />
      </Section>

      <Section title="KeyStats (full)">
        <KeyStats
          stats={toKeyStatsVM(metrics)}
          range={toRangeBarVM(metrics, 137.77)}
          className="px-0"
        />
      </Section>
      <Section title="KeyStats (partial)">
        <KeyStats
          stats={toKeyStatsVM(partialMetrics)}
          range={toRangeBarVM(partialMetrics, 137.77)}
          className="px-0"
        />
      </Section>

      <Section title="SearchFilters">
        <SearchFilters
          filters={toSearchFiltersVM(filters)}
          onExchangeChange={(e) => setFilters((s) => ({ ...s, exchange: e }))}
          onFlagToggle={toggleFlag}
        />
      </Section>

      <Section title="SearchHint">
        <SearchHint text="Search by symbol or company name" />
      </Section>
      <Section title="EmptyState (search: invalid, filters, no match)">
        <SearchEmpty
          empty={toSearchEmptyVM('$#@!', { exchange: 'All', flags: [] }, true)}
          clearLabel="Clear search & filters"
          onClear={() => {}}
        />
        <SearchEmpty
          empty={toSearchEmptyVM('KO', { exchange: 'NASDAQ', flags: ['shortable'] }, false)}
          clearLabel="Clear search & filters"
          onClear={() => {}}
        />
        <SearchEmpty
          empty={toSearchEmptyVM('zzz', { exchange: 'All', flags: [] }, false)}
          clearLabel="Clear search & filters"
          onClear={() => {}}
        />
      </Section>
      <Section title="SearchResultRow (added, not added, no price)">
        <div>
          {results.map((r) => (
            <SearchResultRow
              key={r.symbol}
              result={r}
              href="#detail"
              added={!!added[r.symbol]}
              onToggle={() => setAdded((v) => ({ ...v, [r.symbol]: !v[r.symbol] }))}
            />
          ))}
        </div>
      </Section>

      <Section title="ProfileCard (ProfileHeader + DeviceIdCard)">
        <ProfileCard>
          <ProfileHeader profile={toProfileHeaderVM(devices)} />
          <DeviceIdCard
            device={toDeviceIdVM(devices.thisDevice.deviceId)}
            copied={copied}
            onCopy={() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
          />
        </ProfileCard>
      </Section>

      <Section title="LinkDeviceForm (default, empty, not-found, own-id)">
        <LinkDeviceForm value={linkId} onValueChange={setLinkId} onSubmit={() => {}} />
        {ERRORS.map((e) => (
          <LinkDeviceForm
            key={e.variant}
            value={e.id}
            onValueChange={() => {}}
            onSubmit={() => {}}
            error={{ variant: e.variant, message: linkDeviceErrorText(e.variant, e.id) }}
          />
        ))}
      </Section>

      <Section title="LinkedDevicesSection (devices, empty, offline)">
        <LinkedDevicesSection
          title="Linked devices"
          devices={toLinkedDevicesVM(devices)}
          empty={{
            title: 'No other devices yet',
            description: 'Link one below to sync your watchlist.',
          }}
          onUnlink={() => {}}
        />
        <LinkedDevicesSection
          title="Linked devices"
          devices={toLinkedDevicesVM({ ...devices, linked: [] })}
          empty={{
            title: 'No other devices yet',
            description: 'Link one below to sync your watchlist.',
          }}
          onUnlink={() => {}}
        />
        <LinkedDevicesSection
          title="Linked devices"
          devices={toLinkedDevicesVM(devices)}
          empty={{
            title: 'No other devices yet',
            description: 'Link one below to sync your watchlist.',
          }}
          onUnlink={() => {}}
          disabled
        />
      </Section>
      <Section title="UnlinkSheet">
        <UnlinkSheetDemo />
      </Section>
      <Section title="LinkedDeviceRow">
        <div>
          {toLinkedDevicesVM(devices).rows.map((d) => (
            <LinkedDeviceRow key={d.id} device={d} onUnlink={() => {}} />
          ))}
        </div>
      </Section>

      <Section title="SplashLogo + LoadingBar">
        <button
          type="button"
          onClick={() => setSplashKey((k) => k + 1)}
          className="self-start text-label font-semibold text-brand"
        >
          Replay
        </button>
        <div
          key={splashKey}
          className="relative flex h-72 flex-col items-center justify-center rounded-lg bg-background"
        >
          <SplashLogo />
          <LoadingBar className="absolute bottom-8" />
        </div>
      </Section>
    </>
  );
}

function UnlinkSheetDemo() {
  const [open, setOpen] = useState(false);
  const target = toLinkedDevicesVM(devices).rows[0] ?? null;
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open UnlinkSheet
      </Button>
      <UnlinkSheet
        open={open}
        onOpenChange={setOpen}
        device={target}
        title={target ? `Unlink ${target.name}?` : ''}
        warning="It will stop sharing your watchlist. You can link it again with its device ID."
        confirmLabel="Unlink device"
        cancelLabel="Cancel"
        onConfirm={() => setOpen(false)}
        pending={false}
      />
    </>
  );
}
