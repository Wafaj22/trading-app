import type { ReactNode } from 'react';

type ProfileCardProps = { children: ReactNode };

/** Grey card holding ProfileHeader and DeviceIdCard (Profile.dc.html). */
export function ProfileCard({ children }: ProfileCardProps) {
  return <div className="rounded-lg bg-surface-muted p-4">{children}</div>;
}
