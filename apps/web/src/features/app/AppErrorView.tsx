import { APP_ERROR_COPY as COPY } from './mappers/app-error';
import { ErrorScreen } from './components/ErrorScreen';
import { useRouteErrorActions } from './hooks/useRouteErrorActions';

/** Last app-wide `errorElement` (root route): full screen with a reload. */
export function AppErrorView() {
  const { reload } = useRouteErrorActions();
  return (
    <ErrorScreen
      title={COPY.title}
      description={COPY.description}
      retryLabel={COPY.reload}
      onRetry={reload}
    />
  );
}
