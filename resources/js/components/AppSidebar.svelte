<script lang="ts">
    import { Link, page } from '@inertiajs/svelte';
    import type { Snippet } from 'svelte';
    import AppLogo from '@/components/AppLogo.svelte';
    import NavFooter from '@/components/NavFooter.svelte';
    import NavMain from '@/components/NavMain.svelte';
    import NavUser from '@/components/NavUser.svelte';
    import * as Sidebar from '@/components/ui/sidebar';
    import { toUrl } from '@/lib/utils';
    import { dashboard } from '@/routes';
    import { appNavigation } from '@/lib/app-navigation';

    let {
        children,
    }: {
        children?: Snippet;
    } = $props();

    const mainNavItems = $derived(appNavigation(page.props.auth.user));
    const platformNavItems = $derived(mainNavItems.filter((item) => item.group !== 'system'));
    const systemNavItems = $derived(mainNavItems.filter((item) => item.group === 'system'));

    const footerNavItems = [
        // Old footer
    ];
</script>

<Sidebar.Root collapsible="icon" variant="inset">
    <Sidebar.Header>
        <Sidebar.Menu>
            <Sidebar.MenuItem>
                <Sidebar.MenuButton size="lg">
                    {#snippet child({ props })}
                        <Link
                            {...props}
                            href={toUrl(dashboard())}
                            class={props.class}
                        >
                            <AppLogo />
                        </Link>
                    {/snippet}
                </Sidebar.MenuButton>
            </Sidebar.MenuItem>
        </Sidebar.Menu>
    </Sidebar.Header>

    <Sidebar.Content>
        <Sidebar.Group class="px-2 py-0">
            <Sidebar.GroupLabel>Platform</Sidebar.GroupLabel>
            <Sidebar.GroupContent>
                <NavMain items={platformNavItems} />
            </Sidebar.GroupContent>
        </Sidebar.Group>
        {#if systemNavItems.length}
            <Sidebar.Group class="px-2 py-0">
                <Sidebar.GroupLabel>System</Sidebar.GroupLabel>
                <Sidebar.GroupContent>
                    <NavMain items={systemNavItems} />
                </Sidebar.GroupContent>
            </Sidebar.Group>
        {/if}
    </Sidebar.Content>

    <Sidebar.Footer>
        <NavFooter items={footerNavItems} />
        <NavUser />
    </Sidebar.Footer>
</Sidebar.Root>
{@render children?.()}
