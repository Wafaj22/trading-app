import type { ReactNode } from 'react';
import { Logo } from '@/components/shared/Logo';
import { ScreenScaffold } from '@/components/shared/ScreenScaffold';
import { TopBar } from '@/components/shared/TopBar';

type ProfileLayoutProps = {
  title: string;
  /** Header, ID card, linked devices and link form; or skeleton / error. */
  children: ReactNode;
};

/** Profile screen (Profile.dc.html): centred logo top bar, padded content. */
export function ProfileLayout({ title, children }: ProfileLayoutProps) {
  return (
    <ScreenScaffold
      tabBarSpace
      topBar={
        <TopBar
          align="center"
          title={
            <h1>
              <Logo />
              <span className="sr-only">{title}</span>
            </h1>
          }
        />
      }
    >
      <div className="px-5 pt-1 pb-6">{children}</div>
    </ScreenScaffold>
  );
}
