import { cn } from '@/lib/utils';

type LogoProps = { className?: string; label?: string };

/** Static brand mark from the tab screens' top bar (Main.dc.html). */
export function Logo({ className, label }: LogoProps) {
  return (
    <svg
      viewBox="0 0 828 648"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('block h-7 w-9 text-fg-primary', className)}
    >
      <g fill="currentColor" stroke="currentColor" strokeWidth={40} strokeLinejoin="round">
        <polygon points="338,24 506,82 506,174 338,234" />
        <polygon points="20,506 203,438 203,628 20,628" />
        <polygon points="332,380 506,316 506,628 332,628" />
        <polygon points="634,366 808,432 808,628 634,628" />
      </g>
    </svg>
  );
}
