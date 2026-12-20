import { ChartColumn, Star, User } from 'lucide-react';
import { TabBar, type TabBarItem } from '@/components/shared/TabBar';
import { useActiveTab } from './hooks/useActiveTab';
import { RouterLink } from '@/components/shared/RouterLink';
import { routes } from '@/routes';

const ITEMS: readonly TabBarItem[] = [
  { key: 'stocks', label: 'Stocks', href: routes.stocks, icon: <ChartColumn /> },
  { key: 'watchlist', label: 'Watchlist', href: routes.watchlist, icon: <Star /> },
  { key: 'profile', label: 'Profile', href: routes.profile, icon: <User /> },
];

/** Main tab bar wired to the router. */
export function AppTabBarView() {
  const activeKey = useActiveTab();
  return (
    <TabBar items={ITEMS} activeKey={activeKey} linkComponent={RouterLink} aria-label="Main" />
  );
}
