import LayoutGrid from '@lucide/svelte/icons/layout-grid';
import Users from '@lucide/svelte/icons/users';
import { dashboard } from '@/routes';
import { index as users } from '@/routes/admin/users';
import { index as groups } from '@/routes/admin/groups';
import { index as permissions } from '@/routes/admin/permissions';
import { index as activityLogs } from '@/routes/admin/activity-logs';
import { can } from '@/lib/can';
import type { User, NavItem } from '@/types';

export function appNavigation(user: User): NavItem[] {
    return [
        { title: 'Dashboard', href: dashboard(), icon: LayoutGrid },
        ...(user.finance_enabled && can(user.permissions, 'finance.view')
            ? [{ title: 'Finance', href: '/finance', icon: LayoutGrid }]
            : []),
        ...(can(user.permissions, 'admin.access')
            ? [{ title: 'UI components', href: '/admin/ui', icon: LayoutGrid }]
            : []),
        ...(can(user.permissions, 'admin.access') &&
        can(user.permissions, 'users.view')
            ? [
                  {
                      title: 'Users',
                      href: users(),
                      icon: Users,
                      group: 'rbac' as const,
                  },
              ]
            : []),
        ...(can(user.permissions, 'admin.access') &&
        can(user.permissions, 'groups.view')
            ? [
                  {
                      title: 'Groups',
                      href: groups(),
                      icon: Users,
                      group: 'rbac' as const,
                  },
              ]
            : []),
        ...(can(user.permissions, 'admin.access') &&
        can(user.permissions, 'permissions.view')
            ? [
                  {
                      title: 'Permissions',
                      href: permissions(),
                      icon: Users,
                      group: 'rbac' as const,
                  },
              ]
            : []),
        ...(can(user.permissions, 'admin.access') &&
        can(user.permissions, 'audit.view')
            ? [
                  {
                      title: 'Activity Logs',
                      href: activityLogs(),
                      icon: Users,
                      group: 'rbac' as const,
                  },
              ]
            : []),
        ...(user.groups.includes('owner')
            ? [
                  {
                      title: 'Extension Manager',
                      href: '/admin/extensions',
                      icon: LayoutGrid,
                      group: 'system' as const,
                  },
                  {
                      title: 'Configuration',
                      href: '/admin/configuration',
                      icon: Users,
                      group: 'system' as const,
                  },
                  {
                      title: 'System Health & Maintenance',
                      href: '/admin/maintenance',
                      icon: LayoutGrid,
                      group: 'system' as const,
                  },
              ]
            : []),
    ];
}
