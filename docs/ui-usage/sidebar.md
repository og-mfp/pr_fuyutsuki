# Sidebar

Use the sidebar pieces when building an application navigation shell. Import from `@/components/ui/sidebar`. Normal pages already receive a shell from `resources/js/layouts/app/AppSidebarLayout.svelte`.

```svelte
<script lang="ts">
    import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
</script>

<SidebarProvider>
    <Sidebar>
        <SidebarHeader>Workspace</SidebarHeader>
        <SidebarContent>
            <SidebarGroup>
                <SidebarGroupLabel>Pages</SidebarGroupLabel>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton tooltipContent="Dashboard">
                            {#snippet child({ props })}
                                <a {...props} href="/dashboard">Dashboard</a>
                            {/snippet}
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarGroup>
        </SidebarContent>
    </Sidebar>
    <SidebarInset>
        <header><SidebarTrigger aria-label="Toggle sidebar" /></header>
        <main>Page content</main>
    </SidebarInset>
</SidebarProvider>
```

- `SidebarProvider` owns the open state and responsive behavior; it supports `bind:open`. `Sidebar` supports `side="left"|"right"`, `variant="sidebar"|"floating"|"inset"`, and `collapsible="offcanvas"|"icon"|"none"`.
- `SidebarMenuButton` accepts `isActive`, `variant="default"|"outline"`, `size="default"|"sm"|"lg"`, and `tooltipContent`. Forward its `child` props to an Inertia `Link` as `resources/js/components/NavMain.svelte` does.
- Other exports: `SidebarFooter`, `SidebarGroupAction`, `SidebarGroupContent`, `SidebarInput`, `SidebarMenuAction`, `SidebarMenuBadge`, `SidebarMenuSkeleton`, `SidebarMenuSub`, `SidebarMenuSubItem`, `SidebarMenuSubButton`, `SidebarRail`, `SidebarSeparator`, and `useSidebar`, plus the shown parts and short aliases.
