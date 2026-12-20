import { ZoomOut } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import type { SearchEmptyVM } from '../mappers/search';

type SearchEmptyProps = {
  empty: SearchEmptyVM;
  clearLabel: string;
  onClear: () => void;
};

/** EmptyState, search variant: invalid symbol, no match with filters, or no match. */
export function SearchEmpty({ empty, clearLabel, onClear }: SearchEmptyProps) {
  return (
    <EmptyState
      layout="section"
      icon={<ZoomOut />}
      title={empty.title}
      titleAs="h2"
      description={empty.description}
      action={
        <Button variant="outline" onClick={onClear}>
          {clearLabel}
        </Button>
      }
    />
  );
}
