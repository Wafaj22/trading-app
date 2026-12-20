import { cva } from 'class-variance-authority';
import { MetricRow } from '@/components/domain/MetricRow';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { KeyStatsSectionVM, KeyStatsVM } from '../mappers/key-stats';
import type { RangeBarVM } from '../mappers/range-bar';
import { RangeBar } from './RangeBar';

const toneVariants = cva('', {
  variants: { tone: { gain: 'text-gain', loss: 'text-loss', flat: '' } },
});

function StatGrid({ section }: { section: KeyStatsSectionVM }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {section.stats.map((s) => (
        <MetricRow
          key={s.label}
          label={s.label}
          value={s.value}
          note={s.note}
          className={s.tone && toneVariants({ tone: s.tone })}
        />
      ))}
    </div>
  );
}

function Group({
  title,
  first,
  children,
}: {
  title: string;
  first?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className={cn('mb-2.5 text-title font-semibold', first ? 'mt-4' : 'mt-6')}>{title}</h2>
      <Card>{children}</Card>
    </section>
  );
}

type KeyStatsProps = { stats: KeyStatsVM; range: RangeBarVM; className?: string };

/** Key statistics cards; the 52-week range bar sits in "Price range & momentum". */
export function KeyStats({ stats, range, className }: KeyStatsProps) {
  return (
    <div data-component="KeyStats" className={cn('px-5', className)}>
      <Group title={stats.valuation.title} first>
        <StatGrid section={stats.valuation} />
      </Group>
      <Group title={stats.momentum.title}>
        <RangeBar range={range} />
        <StatGrid section={stats.momentum} />
      </Group>
      <Group title={stats.activity.title}>
        <StatGrid section={stats.activity} />
      </Group>
      <Group title={stats.dividends.title}>
        <StatGrid section={stats.dividends} />
      </Group>
    </div>
  );
}
