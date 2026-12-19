import { Outlet } from 'react-router';
import { useBackButton } from './hooks/useBackButton';

/** Root route: native back button handling around every screen. */
export function AppShellView() {
  useBackButton();
  return <Outlet />;
}
