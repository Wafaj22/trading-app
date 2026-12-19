import { Construction } from 'lucide-react';
import type { ReactNode } from 'react';
import { EmptyState } from '@/components/shared/EmptyState';
import { ScreenScaffold } from '@/components/shared/ScreenScaffold';
import { TopBar } from '@/components/shared/TopBar';

type ScreenPlaceholderProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  tabBarSpace?: boolean;
};

/** Temporary screen until its step (10–14) builds it. */
export function ScreenPlaceholder({
  title,
  description,
  icon,
  tabBarSpace,
}: ScreenPlaceholderProps) {
  return (
    <ScreenScaffold topBar={<TopBar title={<h1>{title}</h1>} />} tabBarSpace={tabBarSpace}>
      <EmptyState
        layout="section"
        icon={icon ?? <Construction />}
        title={title}
        description={description ?? 'Coming in a later step.'}
      />
    </ScreenScaffold>
  );
}
