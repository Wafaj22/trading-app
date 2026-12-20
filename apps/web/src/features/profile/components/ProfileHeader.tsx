import { cn } from '@/lib/utils';
import type { ProfileHeaderVM } from '../mappers/devices';

type ProfileHeaderProps = { profile: ProfileHeaderVM; className?: string };

/** Initial avatar, name and watchlist count. */
export function ProfileHeader({ profile, className }: ProfileHeaderProps) {
  return (
    <div data-component="ProfileHeader" className={cn('flex items-center gap-4', className)}>
      <div
        aria-hidden="true"
        className="flex size-13 shrink-0 items-center justify-center rounded-full bg-brand text-heading font-bold text-fg-inverse"
      >
        {profile.initial}
      </div>
      <div>
        <div className="text-title font-bold">{profile.name}</div>
        <div className="text-label text-fg-secondary tabular-nums">{profile.watchlistText}</div>
      </div>
    </div>
  );
}
