import { IconChartBar, IconLayoutGrid, IconRobot, IconUsers, type Icon } from '@tabler/icons-react';

import type { Capability } from '@/api/types';

export interface NavItem {
  to: string;
  label: string;
  icon: Icon;
  /** Hidden from users without this capability (the route is also guarded). */
  capability?: Capability;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Warehouse map', icon: IconLayoutGrid },
  { to: '/shuttle', label: 'Shuttle status', icon: IconRobot },
  { to: '/dashboard', label: 'Auditor dashboard', icon: IconChartBar, capability: 'view_dashboard' },
  { to: '/users', label: 'Users', icon: IconUsers, capability: 'manage_users' },
];
