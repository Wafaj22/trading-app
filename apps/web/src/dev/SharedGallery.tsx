import { useState, type ReactNode } from 'react';
import {
  ChartLine,
  ChevronLeft,
  MonitorSmartphone,
  Search,
  SearchX,
  Star,
  User,
  WifiOff,
  ChartColumn,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AsyncStateView } from '@/components/shared/AsyncStateView';
import { Avatar } from '@/components/shared/Avatar';
import { Banner } from '@/components/shared/Banner';
import { BottomSheet } from '@/components/shared/BottomSheet';
import { ConfirmSheet } from '@/components/shared/ConfirmSheet';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorBlock } from '@/components/shared/ErrorBlock';
import { IconButton } from '@/components/shared/IconButton';
import { InlineMessage } from '@/components/shared/InlineMessage';
import { Logo } from '@/components/shared/Logo';
import { ScreenScaffold } from '@/components/shared/ScreenScaffold';
import { SectionErrorBoundary } from '@/components/shared/SectionErrorBoundary';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { SegmentedControl } from '@/components/shared/SegmentedControl';
import { SkeletonPrice, SkeletonRowList } from '@/components/shared/SkeletonPresets';
import { Spinner } from '@/components/shared/Spinner';
import { StatusPill } from '@/components/shared/StatusPill';
import { TabBarDock } from '@/components/shared/TabBarDock';
import { TabBar, type TabBarItem } from '@/components/shared/TabBar';
import { TextField } from '@/components/shared/TextField';
import { Toast } from '@/components/shared/Toast';
import { ToggleChip } from '@/components/shared/ToggleChip';
import { TopBar } from '@/components/shared/TopBar';
import { showToast } from '@/components/shared/showToast';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-label font-semibold text-fg-secondary uppercase">{title}</h2>
      {children}
    </section>
  );
}

const tabs: TabBarItem[] = [
  { key: 'stocks', label: 'Stocks', href: '#stocks', icon: <ChartColumn /> },
  { key: 'watchlist', label: 'Watchlist', href: '#watchlist', icon: <Star /> },
  { key: 'profile', label: 'Profile', href: '#profile', icon: <User /> },
];

const ranges = ['1D', '1W', '1M', '3M', '1Y', '5Y'].map((v) => ({ value: v, label: v }));
const exchanges = [
  { value: 'all', label: 'All' },
  { value: 'nasdaq', label: 'NASDAQ' },
  { value: 'nyse', label: 'NYSE' },
  { value: 'arca', label: 'ARCA · ETFs' },
];

function Thrower(): never {
  throw new Error('Gallery: forced render error');
}

export function SharedGallery() {
  const [range, setRange] = useState('1D');
  const [exchange, setExchange] = useState('all');
  const [chips, setChips] = useState({ stocks: true, etfs: false });
  const [tab, setTab] = useState('stocks');
  const [query, setQuery] = useState('');
  const [sheet, setSheet] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [asyncState, setAsyncState] = useState<'loading' | 'error' | 'empty' | 'success'>(
    'loading',
  );
  const [crash, setCrash] = useState(false);

  return (
    <>
      <h1 className="text-heading font-bold">Shared components</h1>

      <Section title="Toast">
        <Toast variant="success">
          <b>NVDA</b> added to Watchlist
        </Toast>
        <Toast variant="error">Couldn’t update your watchlist. Try again.</Toast>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => showToast.success('Saved')}>
            Show success
          </Button>
          <Button variant="secondary" onClick={() => showToast.error('Something failed')}>
            Show error
          </Button>
        </div>
      </Section>

      <Section title="InlineMessage">
        <InlineMessage>That device ID isn’t valid. Check it and try again.</InlineMessage>
      </Section>

      <Section title="Spinner">
        <div className="flex items-center gap-3 text-warning">
          <Spinner />
          <Spinner label="Loading" className="text-fg-secondary" />
        </div>
      </Section>

      <Section title="Skeleton presets">
        <SkeletonPrice label="Loading price" />
        <SkeletonRowList rows={2} label="Loading stocks" />
      </Section>

      <Section title="EmptyState: page (watchlist, not-found)">
        <EmptyState
          layout="page"
          icon={<Star />}
          title="Your watchlist is empty"
          description="Tap the star on any stock to follow its price here."
          action={<Button>Search stocks</Button>}
        />
        <EmptyState
          layout="page"
          icon={<SearchX />}
          title="Stock not found"
          description="Check the symbol, or search the stock list."
          action={<Button>Back to Stocks</Button>}
        />
      </Section>

      <Section title="EmptyState: section (search)">
        <EmptyState
          icon={<Search />}
          title="No matches"
          description="Try another symbol or company name."
          action={<Button variant="outline">Clear search &amp; filters</Button>}
        />
      </Section>

      <Section title="EmptyState: inline (devices)">
        <EmptyState
          layout="inline"
          icon={<MonitorSmartphone />}
          title="No other devices yet"
          description="Link one below to sync your watchlist."
        />
      </Section>

      <Section title="EmptyState: panel (chart)">
        <EmptyState
          layout="panel"
          icon={<ChartLine />}
          title="No price history for this range"
          description="There isn’t enough trading history to draw this range yet."
        />
      </Section>

      <Section title="ErrorBlock">
        <ErrorBlock
          title="Couldn’t load key stats"
          description="This section is unavailable right now."
          onRetry={() => undefined}
        />
      </Section>

      <Section title="AsyncStateView">
        <div className="flex flex-wrap gap-2">
          {(['loading', 'error', 'empty', 'success'] as const).map((s) => (
            <ToggleChip key={s} pressed={asyncState === s} onPressedChange={() => setAsyncState(s)}>
              {s}
            </ToggleChip>
          ))}
        </div>
        <AsyncStateView
          isLoading={asyncState === 'loading'}
          isError={asyncState === 'error'}
          isEmpty={asyncState === 'empty'}
          loading={<SkeletonRowList rows={1} label="Loading" />}
          error={<ErrorBlock title="Couldn’t load" onRetry={() => setAsyncState('success')} />}
          empty={<EmptyState icon={<Search />} title="Nothing here" />}
        >
          <p>Content</p>
        </AsyncStateView>
      </Section>

      <Section title="SectionErrorBoundary">
        <Button variant="secondary" onClick={() => setCrash(true)}>
          Throw in section
        </Button>
        <SectionErrorBoundary
          title="This section failed"
          description="The rest of the screen still works."
        >
          {crash ? <Thrower /> : <p>Section content</p>}
        </SectionErrorBoundary>
      </Section>

      <Section title="SegmentedControl">
        <SegmentedControl
          aria-label="Chart timeframe"
          options={ranges}
          value={range}
          onValueChange={setRange}
        />
        <SegmentedControl
          aria-label="Filter by exchange"
          layout="fit"
          options={exchanges}
          value={exchange}
          onValueChange={setExchange}
        />
      </Section>

      <Section title="IconButton">
        <div className="flex gap-2 bg-surface-muted p-2">
          <IconButton aria-label="Back">
            <ChevronLeft aria-hidden="true" />
          </IconButton>
          <IconButton aria-label="Search stocks" asChild>
            <a href="#search">
              <Search aria-hidden="true" />
            </a>
          </IconButton>
          <IconButton variant="ghost" aria-label="Search">
            <Search aria-hidden="true" />
          </IconButton>
        </div>
      </Section>

      <Section title="ToggleChip">
        <div className="flex gap-2">
          <ToggleChip
            pressed={chips.stocks}
            onPressedChange={(p) => setChips((c) => ({ ...c, stocks: p }))}
          >
            Stocks
          </ToggleChip>
          <ToggleChip
            pressed={chips.etfs}
            onPressedChange={(p) => setChips((c) => ({ ...c, etfs: p }))}
          >
            ETFs
          </ToggleChip>
        </div>
      </Section>

      <Section title="TextField">
        <TextField
          variant="search"
          aria-label="Search stocks"
          placeholder="Search symbol or company"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          trailing={<Button variant="text">Cancel</Button>}
        />
        <TextField aria-label="Device ID" placeholder="Device ID" aria-invalid />
      </Section>

      <Section title="Logo">
        <Logo />
      </Section>

      <Section title="StatusPill">
        <div className="flex flex-wrap gap-2 bg-surface-muted p-2">
          <StatusPill tone="success" glass>
            Market open (glass)
          </StatusPill>
          <StatusPill tone="success">Market open</StatusPill>
          <StatusPill tone="warning">Pre-market</StatusPill>
          <StatusPill tone="accent">After hours</StatusPill>
          <StatusPill tone="neutral">Closed</StatusPill>
          <StatusPill tone="success" indicator="pulse" role="status">
            Live
          </StatusPill>
          <StatusPill tone="warning" indicator="spinner" role="status">
            Connecting…
          </StatusPill>
          <StatusPill tone="danger" indicator={<WifiOff />} role="status">
            Offline
          </StatusPill>
        </div>
      </Section>

      <Section title="Banner">
        <Banner tone="warning">Connection lost. Trying to reconnect…</Banner>
        <Banner tone="danger">You’re offline. Prices won’t update.</Banner>
        <Banner tone="success">Back online.</Banner>
      </Section>

      <Section title="Avatar">
        <div className="flex gap-2">
          {['AA', 'MS', 'NV', 'GO', 'AM', 'TS', 'ME', 'SP'].map((i, n) => (
            <Avatar key={i} initials={i} colorIndex={n} />
          ))}
        </div>
      </Section>

      <Section title="SectionHeader">
        <SectionHeader title="All stocks" trailing="Active · tradable" />
        <SectionHeader variant="count">12 stocks</SectionHeader>
      </Section>

      <Section title="BottomSheet + ConfirmSheet">
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setSheet(true)}>
            Bottom sheet
          </Button>
          <Button variant="destructive" onClick={() => setConfirm(true)}>
            Confirm sheet
          </Button>
        </div>
        <BottomSheet open={sheet} onOpenChange={setSheet} title="Search" hideTitle>
          <div className="px-5 pb-5">
            <TextField variant="search" aria-label="Search stocks" placeholder="Search" />
          </div>
        </BottomSheet>
        <ConfirmSheet
          open={confirm}
          onOpenChange={setConfirm}
          title="Unlink iPad?"
          description="It will stop sharing your watchlist."
          confirmLabel="Unlink device"
          onConfirm={() => setConfirm(false)}
        />
      </Section>

      <Section title="TopBar align=start">
        <TopBar
          align="start"
          title={
            <h1 className="flex items-center gap-2 text-heading font-bold">
              <Logo />
              <span>Stocks</span>
            </h1>
          }
          trailing={
            <IconButton aria-label="Search stocks">
              <Search aria-hidden="true" />
            </IconButton>
          }
        >
          <StatusPill tone="success" glass>
            Market open
          </StatusPill>
        </TopBar>
      </Section>

      <Section title="ScreenScaffold + TopBar + TabBar">
        <ScreenScaffold
          className="h-120 rounded-lg border border-border"
          topBar={
            <TopBar
              title={
                <h1>
                  <Logo label="Stocks" />
                </h1>
              }
              trailing={
                <IconButton aria-label="Search stocks">
                  <Search aria-hidden="true" />
                </IconButton>
              }
            >
              <StatusPill tone="success" glass>
                Market open
              </StatusPill>
            </TopBar>
          }
          tabBarSpace
          overlay={
            <TabBarDock className="absolute">
              <TabBar
                aria-label="Main"
                items={tabs}
                activeKey={tab}
                onNavigate={(item, e) => {
                  e.preventDefault();
                  setTab(item.key);
                }}
              />
            </TabBarDock>
          }
        >
          <SectionHeader title="All stocks" />
          <SkeletonRowList rows={6} label="Loading stocks" />
        </ScreenScaffold>
      </Section>
    </>
  );
}
