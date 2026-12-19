import type { ReactNode } from 'react';

type AsyncStateViewProps = {
  isLoading: boolean;
  isError: boolean;
  isEmpty?: boolean;
  loading: ReactNode;
  error: ReactNode;
  empty?: ReactNode;
  children: ReactNode;
};

/** Picks one of loading, error, empty or content. Order: loading → error → empty → content. */
export function AsyncStateView({
  isLoading,
  isError,
  isEmpty = false,
  loading,
  error,
  empty = null,
  children,
}: AsyncStateViewProps) {
  if (isLoading) return <>{loading}</>;
  if (isError) return <>{error}</>;
  if (isEmpty) return <>{empty}</>;
  return <>{children}</>;
}
