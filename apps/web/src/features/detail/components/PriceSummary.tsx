import { ChevronLeft } from 'lucide-react';
import { cva } from 'class-variance-authority';
import { ConnectionBadge } from '@/components/domain/ConnectionBadge';
import type { ConnectionState } from '@/components/domain/connection';
import { MarketPill } from '@/components/domain/MarketPill';
import { StarButton } from '@/components/domain/StarButton';
import { IconButton } from '@/components/shared/IconButton';
import { cn } from '@/lib/utils';
import type { MarketStatusVM, PriceSummaryVM } from '@/view-models';

type PriceSummaryHeaderProps = {
  symbol: string;
  name: string;
  exchange: string;
  starred: boolean;
  starDisabled?: boolean;
  onToggleStar: () => void;
  onBack: () => void;
  className?: string;
};

/** Part `header`: back, symbol, name · exchange, star. */
export function PriceSummaryHeader({
  symbol,
  name,
  exchange,
  starred,
  starDisabled,
  onToggleStar,
  onBack,
  className,
}: PriceSummaryHeaderProps) {
  return (
    <header
      data-component="PriceSummary"
      data-part="header"
      className={cn('flex items-center px-4 pt-5', className)}
    >
      <IconButton aria-label="Back" onClick={onBack}>
        <ChevronLeft aria-hidden="true" strokeWidth={1.8} />
      </IconButton>
      <div className="ml-3 min-w-0 flex-1">
        <h1 className="text-title font-bold">{symbol}</h1>
        <div className="truncate text-label text-fg-secondary">
          {name} · {exchange}
        </div>
      </div>
      <StarButton
        on={starred}
        name={symbol}
        disabled={starDisabled}
        onToggle={onToggleStar}
        className="bg-glass-1 shadow-control glass-blur-m"
      />
    </header>
  );
}

const changeVariants = cva('text-body font-semibold tabular-nums', {
  variants: { tone: { gain: 'text-gain', loss: 'text-loss', flat: 'text-fg-secondary' } },
});

type PriceSummaryPriceProps = {
  price: PriceSummaryVM;
  currency: string;
  market: Pick<MarketStatusVM, 'phase' | 'label'>;
  connection: ConnectionState;
  className?: string;
};

/** Part `price`: big price, change, market pill, connection badge, time and source. */
export function PriceSummaryPrice({
  price,
  currency,
  market,
  connection,
  className,
}: PriceSummaryPriceProps) {
  return (
    <div
      data-component="PriceSummary"
      data-part="price"
      className={cn('px-5 pt-3 pb-2', className)}
    >
      <div className="text-price font-bold tracking-tight tabular-nums">
        <span aria-label={price.priceText.ariaLabel}>{price.priceText.text}</span>{' '}
        <span className="text-body font-medium tracking-normal text-fg-secondary">{currency}</span>
      </div>
      <div className="mt-0.5 flex flex-wrap items-center gap-3">
        <span className={changeVariants({ tone: price.tone })}>
          <span aria-label={price.changeText.ariaLabel}>{price.changeText.text}</span>{' '}
          <span aria-label={price.changePercentText.ariaLabel}>{price.changePercentText.text}</span>
        </span>
        <MarketPill market={market} />
        <ConnectionBadge state={connection} />
      </div>
      <div className="mt-1 text-caption text-fg-tertiary tabular-nums">{price.timeText.text}</div>
    </div>
  );
}
