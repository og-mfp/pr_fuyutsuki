<script lang="ts">
    import { Link, page } from '@inertiajs/svelte';
    import BookOpen from '@lucide/svelte/icons/book-open';
    import FolderGit2 from '@lucide/svelte/icons/folder-git-2';
    import LayoutGrid from '@lucide/svelte/icons/layout-grid';
    import Users from '@lucide/svelte/icons/users';
    import type { Snippet } from 'svelte';
    import AppLogo from '@/components/AppLogo.svelte';
    import NavFooter from '@/components/NavFooter.svelte';
    import NavMain from '@/components/NavMain.svelte';
    import NavUser from '@/components/NavUser.svelte';
    import {
        Sidebar,
        SidebarContent,
        SidebarFooter,
        SidebarHeader,
        SidebarMenu,
        SidebarMenuButton,
        SidebarMenuItem,
    } from '@/components/ui/sidebar';
    import { toUrl } from '@/lib/utils';
    import { dashboard } from '@/routes';
    import { index as users } from '@/routes/admin/users';
    import { index as groups } from '@/routes/admin/groups';
    import { index as permissions } from '@/routes/admin/permissions';
    import { index as activityLogs } from '@/routes/admin/activity-logs';
    import { can } from '@/lib/can';
    import type { NavItem } from '@/types';

    let {
        children,
    }: {
        children?: Snippet;
    } = $props();

    const mainNavItems: NavItem[] = $derived([
        {
            title: 'Dashboard',
            href: dashboard(),
            icon: LayoutGrid,
        },
        ...(can(page.props.auth.user.permissions, 'admin.access')
            ? [{ title: 'UI components', href: '/admin/ui', icon: LayoutGrid }] : []),
        ...(can(page.props.auth.user.permissions, 'admin.access') && can(page.props.auth.user.permissions, 'users.view')
            ? [{ title: 'Users', href: users(), icon: Users }] : []),
        ...(can(page.props.auth.user.permissions, 'admin.access') && can(page.props.auth.user.permissions, 'groups.view')
            ? [{ title: 'Groups', href: groups(), icon: Users }] : []),
        ...(can(page.props.auth.user.permissions, 'admin.access') && can(page.props.auth.user.permissions, 'permissions.view')
            ? [{ title: 'Permissions', href: permissions(), icon: Users }] : []),
        ...(can(page.props.auth.user.permissions, 'admin.access') && can(page.props.auth.user.permissions, 'audit.view')
            ? [{ title: 'Activity Logs', href: activityLogs(), icon: Users }] : []),
        ...(page.props.auth.user.groups.includes('owner')
            ? [{ title: 'Configuration', href: '/admin/configuration', icon: Users }, { title: 'System Health & Maintenance', href: '/admin/maintenance', icon: LayoutGrid }] : []),
    ]);

    const footerNavItems: NavItem[] = [
        // Old footer
    ];
</script>

<Sidebar collapsible="icon" variant="inset">
    <SidebarHeader>
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton size="lg">
                    {#snippet child({ props })}
                        <Link
                            {...props}
                            href={toUrl(dashboard())}
                            class={props.class}
                        >
                            <AppLogo />
                        </Link>
                    {/snippet}
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    </SidebarHeader>

    <SidebarContent>
        <NavMain items={mainNavItems} />
    </SidebarContent>

    <SidebarFooter>
        <NavFooter items={footerNavItems} />
        <NavUser />
    </SidebarFooter>
</Sidebar>
{@render children?.()}
