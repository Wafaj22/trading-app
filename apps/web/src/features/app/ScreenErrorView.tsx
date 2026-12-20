import { APP_ERROR_COPY as COPY } from './mappers/app-error';
import { ErrorScreen } from './components/ErrorScreen';
import { useRouteErrorActions } from './hooks/useRouteErrorActions';

/** `errorElement` for screens in the tab layout: the tab bar stays, only the screen fails. */
export function ScreenErrorView() {
  const { retry, goToStocks } = useRouteErrorActions();
  return (
    <ErrorScreen
      tabBarSpace
      title={COPY.title}
      description={COPY.description}
      retryLabel={COPY.retry}
      onRetry={retry}
      secondaryLabel={COPY.backToStocks}
      onSecondary={goToStocks}
    />
  );
}
