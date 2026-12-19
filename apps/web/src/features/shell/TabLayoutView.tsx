import { Outlet } from 'react-router';
import { TabBarDock } from '@/components/shared/TabBarDock';
import { SearchSheetView } from '@/features/search/SearchSheetView';
import { AppTabBarView } from './AppTabBarView';

/**
 * Layout route for screens with the tab bar: renders it once so it persists across tabs.
 * Also mounts the search sheet once; the sheet reads its own open state, so this layout
 * does not re-render when it opens or closes.
 */
export function TabLayoutView() {
  return (
    <>
      <Outlet />
      <TabBarDock>
        <AppTabBarView />
      </TabBarDock>
      <SearchSheetView />
    </>
  );
}
