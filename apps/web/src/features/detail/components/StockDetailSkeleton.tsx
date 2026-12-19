import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

/** Chart placeholder while history loads (DetailLoading.dc.html). */
export function ChartSkeleton() {
  return <Skeleton aria-hidden="true" className="mx-5 mt-2 h-50 rounded-md" />;
}

function StatCells({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <Skeleton className="h-2.5 w-11/20" />
          <Skeleton className="mt-1.5 h-4 w-7/10" />
        </div>
      ))}
    </div>
  );
}

/** Four key-stats cards in their loading state (DetailLoading.dc.html). */
export function KeyStatsSkeleton({ label }: { label: string }) {
  const cards = [4, 2, 2, 2];
  return (
    <div
      data-component="Skeleton"
      data-variant="key-stats"
      aria-busy="true"
      aria-label={label}
      className="px-5"
    >
      {cards.map((count, i) => (
        <div key={i}>
          <Skeleton className="mt-6 mb-3 h-4.5 w-37.5" />
          <Card className="px-4 py-3.5">
            {i === 1 && <Skeleton className="mb-4 h-10 w-full" />}
            <StatCells count={count} />
          </Card>
        </div>
      ))}
    </div>
  );
}
