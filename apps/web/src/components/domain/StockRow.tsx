import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { DefaultLink, type LinkComponent } from '@/components/shared/DefaultLink';
import { Badge } from '@/components/ui/badge';
import type { StockRowVM } from '@/view-models';
import { PriceChangeChip } from './PriceChangeChip';
import { StarButton } from './StarButton';
import { SymbolAvatar } from './SymbolAvatar';

const changeAbsVariants = cva('mt-px text-caption font-medium tabular-nums', {
  variants: {
    tone: { gain: 'text-gain', loss: 'text-loss', flat: 'text-fg-tertiary' },
  },
});

export type PriceFlash = 'up' | 'down';

type StockRowProps = {
  row: StockRowVM;
  /** Link to the stock detail. */
  href: string;
  /** Router link; defaults to `<a>`. */
  linkComponent?: LinkComponent;
  starred: boolean;
  starDisabled?: boolean;
  onToggleStar: () => void;
  /** Flash the price after a live trade; replays whenever the price text changes. */
  flash?: PriceFlash;
  className?: string;
};

/** A stock in a list: avatar, symbol, name, meta, price, change and star. */
export function StockRow({
  row,
  href,
  linkComponent: Link = DefaultLink,
  starred,
  starDisabled,
  onToggleStar,
  flash,
  className,
}: StockRowProps) {
  return (
    <div
      data-component="StockRow"
      data-variant={row.tone}
      className={cn(
        'flex h-19 items-center gap-3 border-b border-border bg-surface px-5',
        className,
      )}
    >
      <Link
        href={href}
        aria-label={row.priceLabel}
        className="flex min-w-0 flex-1 items-center gap-3 text-fg-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <SymbolAvatar symbol={row.symbol} colorIndex={row.avatarIndex} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-title font-semibold">{row.symbol}</span>
            <Badge>{row.exchange}</Badge>
          </div>
          <div className="truncate text-label text-fg-secondary">{row.name}</div>
          <div
            data-part="meta"
            className="mt-px truncate text-caption text-fg-tertiary tabular-nums"
          >
            {row.metaText}
          </div>
        </div>
        <div className="min-w-18 text-right">
          <div
            key={flash ? `${flash}-${row.priceText.text}` : undefined}
            data-part="price"
            data-variant={flash && `flash-${flash}`}
            className={cn(
              'inline-block rounded-xs px-0.5 text-title font-semibold tabular-nums',
              flash === 'up' && 'animate-flash-gain',
              flash === 'down' && 'animate-flash-loss',
            )}
          >
            {row.priceText.text}
          </div>
          <div>
            <PriceChangeChip text={row.changeText} tone={row.tone} className="mt-0.5" />
          </div>
          <div
            data-part="change"
            aria-label={row.changeAbsText.ariaLabel}
            className={changeAbsVariants({ tone: row.tone })}
          >
            {row.changeAbsText.text}
          </div>
        </div>
      </Link>
      <StarButton
        on={starred}
        name={row.name}
        disabled={starDisabled}
        onToggle={onToggleStar}
        className="-mr-2.5"
      />
    </div>
  );
}
