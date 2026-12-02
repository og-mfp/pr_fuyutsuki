<script lang="ts">
    import SidebarMenuLabel from '@/components/SidebarMenuLabel.svelte';
    import { Link } from '@inertiajs/svelte';
    import * as Collapsible from '@/components/ui/collapsible';
    import * as DropdownMenu from '@/components/ui/dropdown-menu';
    import ChevronRight from '@lucide/svelte/icons/chevron-right';
    import Users from '@lucide/svelte/icons/users';
    import {
        SidebarMenu,
        SidebarMenuButton,
        SidebarMenuItem,
        SidebarMenuSub,
        SidebarMenuSubButton,
        SidebarMenuSubItem,
        useSidebar,
    } from '@/components/ui/sidebar';
    import { currentUrlState } from '@/lib/currentUrl.svelte';
    import { toUrl } from '@/lib/utils';
    import type { NavItem } from '@/types';

    let { items = [], followActiveChild = false }: { items: NavItem[]; followActiveChild?: boolean } = $props();

    const url = currentUrlState();
    const sidebar = useSidebar();
    const rbacItems = $derived(items.filter((item) => item.group === 'rbac'));
    const activeRbac = $derived(rbacItems.some((item) => {
        const path = toUrl(item.href);
        return url.currentUrl === path || url.currentUrl.startsWith(`${path}/`);
    }));
    let rbacOpen = $state(false);
    let rbacMenuOpen = $state(false);

    $effect(() => {
        if (!sidebar.isMobile && sidebar.state === 'collapsed') rbacOpen = false;
    });

</script>

<SidebarMenu>
        {#each items as item (toUrl(item.href))}
            {#if item.group === 'rbac'}
                {#if item === rbacItems[0]}
                    <SidebarMenuItem class="py-1">
                        {#if !sidebar.isMobile && sidebar.state === 'collapsed'}
                            <DropdownMenu.Root bind:open={rbacMenuOpen}>
                                <DropdownMenu.Trigger>
                                    {#snippet child({ props })}
                                        <SidebarMenuButton {...props} isActive={(followActiveChild && activeRbac) || rbacMenuOpen} aria-label="RBAC" tooltipContent="RBAC">
                                            <Users class="size-4 shrink-0" />
                                            <span>RBAC</span>
                                        </SidebarMenuButton>
                                    {/snippet}
                                </DropdownMenu.Trigger>
                                <DropdownMenu.Content side="right" align="start" sideOffset={4}>
                                    {#each rbacItems as entry (toUrl(entry.href))}
                                        {@const active = url.currentUrl === toUrl(entry.href) || url.currentUrl.startsWith(`${toUrl(entry.href)}/`)}
                                        <DropdownMenu.Item class="aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground">
                                            {#snippet child({ props })}
                                                <Link {...props} href={toUrl(entry.href)} aria-current={active ? 'page' : undefined}>
                                                    {entry.title}
                                                </Link>
                                            {/snippet}
                                        </DropdownMenu.Item>
                                    {/each}
                                </DropdownMenu.Content>
                            </DropdownMenu.Root>
                        {:else}
                        <Collapsible.Root
                            bind:open={rbacOpen}
                            class="group/collapsible rounded-md has-[[data-slot=collapsible-content]:not([hidden])]:bg-sidebar-accent has-[[data-slot=collapsible-content]:not([hidden])]:text-sidebar-accent-foreground"
                        >
                            <Collapsible.Trigger>
                                {#snippet child({ props })}
                                    <SidebarMenuButton
                                        {...props}
                                        isActive={followActiveChild && activeRbac}
                                        class="group-has-[[data-slot=collapsible-content]:not([hidden])]/collapsible:bg-transparent group-has-[[data-slot=collapsible-content]:not([hidden])]/collapsible:hover:bg-transparent"
                                        aria-label="RBAC"
                                    >
                                        <Users class="size-4 shrink-0" />
                                        <span>RBAC</span>
                                        <ChevronRight class="ml-auto size-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
                                    </SidebarMenuButton>
                                {/snippet}
                            </Collapsible.Trigger>
                            <Collapsible.Content id="rbac-navigation" class="overflow-hidden motion-safe:data-[state=open]:animate-collapsible-down motion-safe:data-[state=closed]:animate-collapsible-up">
                                <SidebarMenuSub class="mx-1 mb-1 translate-x-0 border-0 p-1">
                                    {#each rbacItems as entry (toUrl(entry.href))}
                                        {@const active = url.currentUrl === toUrl(entry.href) || url.currentUrl.startsWith(`${toUrl(entry.href)}/`)}
                                        <SidebarMenuSubItem>
                                            <SidebarMenuSubButton isActive={active} aria-current={active ? 'page' : undefined}>
                                                {#snippet child({ props })}
                                                    <Link {...props} href={toUrl(entry.href)} class={props.class}>
                                                        <SidebarMenuLabel title={entry.title} />
                                                    </Link>
                                                {/snippet}
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>
                                    {/each}
                                </SidebarMenuSub>
                            </Collapsible.Content>
                        </Collapsible.Root>
                        {/if}
                    </SidebarMenuItem>
                {/if}
            {:else}
                <SidebarMenuItem class="py-1">
                    <SidebarMenuButton
                        isActive={url.isCurrentUrl(item.href, url.currentUrl)}
                        tooltipContent={item.title}
                    >
                        {#snippet child({ props })}
                            <Link {...props} href={toUrl(item.href)} class={props.class}>
                                {#if item.icon}
                                    <item.icon class="size-4 shrink-0" />
                                {/if}
                                <SidebarMenuLabel title={item.title} />
                            </Link>
                        {/snippet}
                    </SidebarMenuButton>
                </SidebarMenuItem>
            {/if}
        {/each}
</SidebarMenu>