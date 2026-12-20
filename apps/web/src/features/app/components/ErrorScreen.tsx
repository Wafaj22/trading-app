import { ErrorBlock } from '@/components/shared/ErrorBlock';
import { ScreenScaffold } from '@/components/shared/ScreenScaffold';

type ErrorScreenProps = {
  title: string;
  description: string;
  retryLabel: string;
  onRetry: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  /** Leave room for the tab bar (screen errors inside the tab layout). */
  tabBarSpace?: boolean;
};

/** Whole-screen fallback after a render crash (reuses ErrorBlock from DetailNoData.dc.html). */
export function ErrorScreen({ tabBarSpace, ...block }: ErrorScreenProps) {
  return (
    <ScreenScaffold tabBarSpace={tabBarSpace}>
      <ErrorBlock {...block} className="mx-5 mt-4" />
    </ScreenScaffold>
  );
}
