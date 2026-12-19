import { useState, type ReactNode } from 'react';
import type { MarketPhase, Stock, StockPrice } from '@trading/contracts';
import { ConnectionBadge } from '@/components/domain/ConnectionBadge';
import { ConnectionBanner } from '@/components/domain/ConnectionBanner';
import { MarketPill } from '@/components/domain/MarketPill';
import { MetricRow } from '@/components/domain/MetricRow';
import { PriceChangeChip } from '@/components/domain/PriceChangeChip';
import { StarButton } from '@/components/domain/StarButton';
import { StockRow, type PriceFlash } from '@/components/domain/StockRow';
import { SymbolAvatar } from '@/components/domain/SymbolAvatar';
import { display, toMarketStatusVM, toStockRowVM } from '@/view-models';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-label font-semibold text-fg-secondary uppercase">{title}</h2>
      {children}
    </section>
  );
}

// Gallery inputs in contract shape, run through the real view models.
const T_342 = Date.UTC(2025, 11, 17, 20, 42);
const T_400 = Date.UTC(2025, 11, 17, 21, 0);
const NEXT = Date.UTC(2025, 11, 18, 14, 30);

const stock = (symbol: string, name: string, exchange: string): Stock => ({
  symbol,
  name,
  exchange,
  tradable: true,
  fractionable: true,
  shortable: true,
  marginable: true,
});
const price = (symbol: string, p: number, pct: number): StockPrice => ({
  symbol,
  currency: 'USD',
  price: p,
  previousClose: p / (1 + pct / 100),
  change: p - p / (1 + pct / 100),
  changePercent: pct,
  volume: 48_200_000,
  updatedAt: T_342,
  lastCloseAt: T_400,
});

const AAPL = stock('AAPL', 'Apple Inc.', 'NASDAQ');
const TSLA = stock('TSLA', 'Tesla, Inc.', 'NASDAQ');
const KO = stock('KO', 'The Coca-Cola Company', 'NYSE');
const SPY = stock('SPY', 'SPDR S&P 500 ETF Trust', 'ARCA');

const aaplGain = toStockRowVM(AAPL, price('AAPL', 328.73, 3.65), 'OPEN');

const rows: { title: string; vm: ReturnType<typeof toStockRowVM>; flash?: PriceFlash }[] = [
  { title: 'gain', vm: aaplGain },
  { title: 'loss', vm: toStockRowVM(TSLA, price('TSLA', 376, -3.43), 'OPEN') },
  { title: 'flat', vm: toStockRowVM(KO, price('KO', 70.12, 0), 'OPEN') },
  { title: '— (no price)', vm: toStockRowVM(SPY, null, 'OPEN') },
  { title: 'closed', vm: toStockRowVM(AAPL, price('AAPL', 328.73, 0.66), 'CLOSED') },
  { title: 'flash up', vm: toStockRowVM(AAPL, price('AAPL', 328.73, 3.65), 'OPEN'), flash: 'up' },
  { title: 'flash down', vm: toStockRowVM(TSLA, price('TSLA', 376, -3.43), 'OPEN'), flash: 'down' },
];

const phases: MarketPhase[] = ['OPEN', 'PRE', 'AFTER', 'CLOSED'];

export function DomainGallery() {
  const [starred, setStarred] = useState<Record<string, boolean>>({ AAPL: true });
  const [star, setStar] = useState(false);
  const toggle = (s: string) => () => setStarred((v) => ({ ...v, [s]: !v[s] }));

  return (
    <>
      <h1 className="text-heading font-bold">Domain components</h1>

      <Section title="MarketPill">
        <div className="flex flex-wrap gap-2">
          {phases.map((phase) => (
            <MarketPill
              key={phase}
              market={toMarketStatusVM({ phase, isMarketDay: true, nextChangeAt: NEXT })}
            />
          ))}
        </div>
      </Section>

      <Section title="ConnectionBadge">
        <div className="flex flex-wrap gap-2">
          <ConnectionBadge state="live" />
          <ConnectionBadge state="connecting" />
          <ConnectionBadge state="offline" />
        </div>
      </Section>

      <Section title="ConnectionBanner">
        <ConnectionBanner state="connecting" />
        <ConnectionBanner state="offline" lastUpdatedText="3:42 PM ET" />
      </Section>

      <Section title="SymbolAvatar">
        <div className="flex gap-2">
          {['AAPL', 'TSLA', 'XOM', 'KO', 'SPY', 'QQQ'].map((s) => (
            <SymbolAvatar
              key={s}
              symbol={s}
              colorIndex={toStockRowVM(stock(s, s, ''), null, 'OPEN').avatarIndex}
            />
          ))}
        </div>
      </Section>

      <Section title="PriceChangeChip">
        <div className="flex gap-2">
          <PriceChangeChip text={display('+3.65%')} tone="gain" />
          <PriceChangeChip text={display('−3.43%')} tone="loss" />
          <PriceChangeChip text={display('0.00%')} tone="flat" />
          <PriceChangeChip text={display('—')} tone="flat" />
        </div>
      </Section>

      <Section title="StarButton (off, on, disabled)">
        <div className="flex gap-2">
          <StarButton on={star} name="Apple Inc." onToggle={() => setStar((v) => !v)} />
          <StarButton on name="Apple Inc." onToggle={() => {}} />
          <StarButton on={false} name="Apple Inc." disabled onToggle={() => {}} />
        </div>
      </Section>

      <Section title="StockRow">
        <div className="-mx-5 flex flex-col">
          {rows.map(({ title, vm, flash }) => (
            <div key={title}>
              <div className="px-5 pt-2 text-caption text-fg-tertiary">{title}</div>
              <StockRow
                row={vm}
                href="#detail"
                flash={flash}
                starred={!!starred[vm.symbol]}
                onToggleStar={toggle(vm.symbol)}
              />
            </div>
          ))}
          <div className="px-5 pt-2 text-caption text-fg-tertiary">star disabled (offline)</div>
          <StockRow
            row={aaplGain}
            href="#detail"
            starred={false}
            starDisabled
            onToggleStar={() => {}}
          />
        </div>
      </Section>

      <Section title="MetricRow">
        <div className="grid grid-cols-2 gap-4">
          <MetricRow label="Market cap" value={display('3.31T')} />
          <MetricRow label="P/E ratio" value={display('54.2')} note="Trailing 12 months" />
          <MetricRow label="Dividend yield" value={display('—')} />
        </div>
      </Section>
    </>
  );
}
