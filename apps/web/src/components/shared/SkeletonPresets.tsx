import { Skeleton } from '@/components/ui/skeleton';

type SkeletonRowListProps = { rows?: number; label: string };

/** List of avatar rows (MainLoading.dc.html, variant row-list). */
export function SkeletonRowList({ rows = 6, label }: SkeletonRowListProps) {
  return (
    <div data-component="Skeleton" data-variant="row-list" aria-busy="true" aria-label={label}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex h-19 items-center gap-3 border-b border-border px-5">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-3.5 w-12.5" />
            <Skeleton className="h-2.5 w-30" />
            <Skeleton className="h-2 w-22.5" />
          </div>
          <div className="flex w-18 flex-col items-end gap-1.5">
            <Skeleton className="h-3.5 w-14" />
            <Skeleton className="h-4 w-11" />
          </div>
        </div>
      ))}
    </div>
  );
}

type SkeletonPriceProps = { label: string };

/** Large value + change line (DetailLoading.dc.html, variant price). */
export function SkeletonPrice({ label }: SkeletonPriceProps) {
  return (
    <div
      data-component="Skeleton"
      data-variant="price"
      aria-busy="true"
      aria-label={label}
      className="px-5 pt-4 pb-2"
    >
      <Skeleton className="h-10 w-42.5" />
      <div className="mt-2.5 flex gap-2">
        <Skeleton className="h-4.5 w-27.5" />
        <Skeleton className="h-5.5 w-22.5 rounded-full" />
      </div>
      <Skeleton className="mt-2.5 h-3 w-45" />
    </div>
  );
}
