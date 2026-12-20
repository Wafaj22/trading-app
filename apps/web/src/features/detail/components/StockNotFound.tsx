import { ChevronLeft, SearchX } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { IconButton } from '@/components/shared/IconButton';
import { ScreenScaffold } from '@/components/shared/ScreenScaffold';
import { DefaultLink, type LinkComponent } from '@/components/shared/DefaultLink';
import { Button } from '@/components/ui/button';

type StockNotFoundProps = {
  symbol: string;
  title: string;
  /** Text before and after the bold symbol. */
  before: string;
  after: string;
  actionLabel: string;
  actionHref: string;
  backLabel: string;
  onBack: () => void;
  linkComponent?: LinkComponent;
};

/** Unknown symbol (NotFound.dc.html). */
export function StockNotFound({
  symbol,
  title,
  before,
  after,
  actionLabel,
  actionHref,
  backLabel,
  onBack,
  linkComponent: Link = DefaultLink,
}: StockNotFoundProps) {
  return (
    <ScreenScaffold tabBarSpace>
      <header className="flex items-center px-4 pt-5">
        <IconButton aria-label={backLabel} onClick={onBack}>
          <ChevronLeft aria-hidden="true" strokeWidth={1.8} />
        </IconButton>
      </header>
      <EmptyState
        layout="page"
        className="pt-30"
        icon={<SearchX />}
        titleAs="h1"
        title={title}
        description={
          <>
            {before}
            <b className="text-fg-primary">{symbol}</b>
            {after}
          </>
        }
        action={
          <Button asChild className="px-6">
            <Link href={actionHref}>{actionLabel}</Link>
          </Button>
        }
      />
    </ScreenScaffold>
  );
}
