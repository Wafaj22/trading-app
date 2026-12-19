import { cn } from '@/lib/utils';

const avatarColors = [
  'bg-avatar-0',
  'bg-avatar-1',
  'bg-avatar-2',
  'bg-avatar-3',
  'bg-avatar-4',
  'bg-avatar-5',
  'bg-avatar-6',
  'bg-avatar-7',
] as const;

type AvatarProps = {
  initials: string;
  /** 0–7, picks one of the avatar palette tokens. */
  colorIndex: number;
  className?: string;
};

/** Initials on a colour. Generic base of SymbolAvatar. */
export function Avatar({ initials, colorIndex, className }: AvatarProps) {
  const color = avatarColors[((colorIndex % 8) + 8) % 8];
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex size-10 shrink-0 items-center justify-center rounded-full text-caption font-bold text-fg-inverse',
        color,
        className,
      )}
    >
      {initials}
    </div>
  );
}
