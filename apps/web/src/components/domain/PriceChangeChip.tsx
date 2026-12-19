import { cva } from 'class-variance-authority';
import type { Tone } from '@trading/shared-domain';
import { cn } from '@/lib/utils';
import type { DisplayText } from '@/view-models';

const chipVariants = cva(
  'inline-block rounded-sm px-1.5 py-px text-caption font-semibold tabular-nums',
  {
    variants: {
      tone: {
        gain: 'bg-gain-soft text-gain',
        loss: 'bg-loss-soft text-loss',
        flat: 'bg-surface-subtle text-fg-secondary',
      },
    },
  },
);

type PriceChangeChipProps = {
  text: DisplayText;
  tone: Tone;
  className?: string;
};

/** Signed percent change on a gain, loss or flat tint. */
export function PriceChangeChip({ text, tone, className }: PriceChangeChipProps) {
  return (
    <span
      data-component="PriceChangeChip"
      data-variant={tone}
      aria-label={text.ariaLabel}
      className={cn(chipVariants({ tone }), className)}
    >
      {text.text}
    </span>
  );
}
