import { Outlet } from 'react-router';
import { TabBarDock } from '@/components/shared/TabBarDock';
import { AppTabBarView } from './AppTabBarView';

/** Layout route for screens with the tab bar: renders it once so it persists across tabs. */
export function TabLayoutView() {
  return (
    <>
      <Outlet />
      <TabBarDock>
        <AppTabBarView />
      </TabBarDock>
    </>
  );
}
