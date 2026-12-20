import { Check, Plus } from 'lucide-react';
import { cva } from 'class-variance-authority';
import { SymbolAvatar } from '@/components/domain/SymbolAvatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { DefaultLink, type LinkComponent } from '@/components/shared/DefaultLink';
import type { SearchResultVM } from '../mappers/search';

const toggleVariants = cva(
  'relative inline-flex h-9 min-w-19 shrink-0 items-center justify-center gap-1 rounded-full border px-3 text-label font-semibold outline-none transition-[background-color,color,transform] duration-fast ease-standard after:absolute after:inset-x-0 after:-inset-y-1 focus-visible:ring-2 focus-visible:ring-ring active:scale-97 disabled:opacity-50',
  {
    variants: {
      added: {
        true: 'border-brand-border bg-brand-soft text-brand',
        false: 'border-border-strong bg-surface text-fg-primary',
      },
    },
  },
);

type SearchResultRowProps = {
  result: SearchResultVM;
  href: string;
  /** Router link; defaults to `<a>`. */
  linkComponent?: LinkComponent;
  added: boolean;
  toggleDisabled?: boolean;
  onToggle: () => void;
  /** Called when the row link is followed (e.g. to close the sheet). */
  onNavigate?: () => void;
  className?: string;
};

/** A search result: link to the stock, plus the add/remove watchlist toggle. */
export function SearchResultRow({
  result,
  href,
  linkComponent: Link = DefaultLink,
  added,
  toggleDisabled,
  onToggle,
  onNavigate,
  className,
}: SearchResultRowProps) {
  return (
    <div
      data-component="SearchResultRow"
      className={cn('flex min-h-18 items-center gap-3 border-b border-border', className)}
    >
      <Link
        href={href}
        onClick={onNavigate}
        className="flex min-w-0 flex-1 items-center gap-3 text-fg-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <SymbolAvatar symbol={result.symbol} colorIndex={result.avatarIndex} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="text-title font-semibold">{result.symbol}</span>
            <Badge>{result.exchange}</Badge>
          </span>
          <span className="block truncate text-label text-fg-secondary">{result.name}</span>
          <span className="mt-px block truncate text-caption text-fg-tertiary">
            {result.flagsText}
          </span>
        </span>
        <span
          aria-label={result.priceText.ariaLabel}
          className="text-body font-semibold tabular-nums"
        >
          {result.priceText.text}
        </span>
      </Link>
      <button
        type="button"
        data-component="SearchResultRow"
        data-part="add-toggle"
        aria-pressed={added}
        aria-label={added ? result.removeLabel : result.addLabel}
        disabled={toggleDisabled}
        onClick={onToggle}
        className={toggleVariants({ added })}
      >
        {added ? (
          <Check aria-hidden="true" className="size-3.5" />
        ) : (
          <Plus aria-hidden="true" className="size-3.5" />
        )}
        {added ? 'Added' : 'Add'}
      </button>
    </div>
  );
}
