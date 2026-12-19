import type { ComponentProps } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

type ToggleChipProps = Omit<ComponentProps<'button'>, 'onChange'> & {
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
};

/** 36px chip with a 44px tap area. */
export function ToggleChip({
  pressed,
  onPressedChange,
  className,
  children,
  ...props
}: ToggleChipProps) {
  return (
    <button
      type="button"
      data-component="ToggleChip"
      aria-pressed={pressed}
      onClick={() => onPressedChange(!pressed)}
      className={cn(
        'relative inline-flex h-9 shrink-0 items-center gap-1 rounded-full border px-3 text-label font-semibold outline-none transition-[background-color,color,transform] duration-fast ease-standard after:absolute after:inset-x-0 after:-inset-y-1 focus-visible:ring-2 focus-visible:ring-ring active:scale-97',
        pressed
          ? 'border-fg-primary bg-fg-primary text-fg-inverse'
          : 'border-border-strong bg-surface text-fg-primary',
        className,
      )}
      {...props}
    >
      {pressed && <Check aria-hidden="true" className="size-3.5" />}
      {children}
    </button>
  );
}
