<script lang="ts">
    import { Link, page } from '@inertiajs/svelte';
    import type { Snippet } from 'svelte';
    import AppLogo from '@/components/AppLogo.svelte';
    import NavFooter from '@/components/NavFooter.svelte';
    import NavMain from '@/components/NavMain.svelte';
    import NavUser from '@/components/NavUser.svelte';
    import * as Sidebar from '@/components/ui/sidebar';
    import * as ScrollArea from '@/components/ui/scroll-area';
    import { toUrl } from '@/lib/utils';
    import { dashboard } from '@/routes';
    import { appNavigation } from '@/lib/app-navigation';

    let {
        children,
    }: {
        children?: Snippet;
    } = $props();

    let navigationViewport = $state<HTMLDivElement | null>(null);
    let navigationContent = $state<HTMLDivElement | null>(null);
    let canScrollUp = $state(false);
    let canScrollDown = $state(false);

    $effect(() => {
        const viewport = navigationViewport;
        const content = navigationContent;
        if (!viewport || !content) return;

        const update = () => {
            const scrollable = getComputedStyle(viewport).overflowY !== 'hidden';
            canScrollUp = scrollable && viewport.scrollTop > 1;
            canScrollDown = scrollable && viewport.scrollTop + viewport.clientHeight < viewport.scrollHeight - 1;
        };
        const observer = new ResizeObserver(update);
        observer.observe(viewport);
        observer.observe(content);
        viewport.addEventListener('scroll', update, { passive: true });
        update();
        return () => {
            observer.disconnect();
            viewport.removeEventListener('scroll', update);
        };
    });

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
                <Sidebar.MenuButton size="lg" class="h-auto min-h-12 group-data-[collapsible=icon]:min-h-0 [&>div:last-child]:min-w-32 [&>div:last-child]:opacity-100 motion-safe:[&>div:last-child]:transition-opacity motion-safe:[&>div:last-child]:duration-200 group-data-[collapsible=icon]:[&>div:last-child]:opacity-0">
                    {#snippet child({ props })}
                        <Link
                            {...props}
                            href={toUrl(dashboard())}
                            class={props.class}
                        >
                            <AppLogo boxFallback />
                        </Link>
                    {/snippet}
                </Sidebar.MenuButton>
            </Sidebar.MenuItem>
        </Sidebar.Menu>
    </Sidebar.Header>

    <Sidebar.Content class="relative overflow-hidden">
        <ScrollArea.Root bind:viewportRef={navigationViewport} class="min-h-0 flex-1" viewportClass="group-data-[collapsible=icon]:overflow-hidden" aria-label="Sidebar navigation">
            <div bind:this={navigationContent}>
                <Sidebar.Group class="px-2 py-0">
                    <Sidebar.GroupLabel>Platform</Sidebar.GroupLabel>
                    <Sidebar.GroupContent>
                        <NavMain items={platformNavItems} followActiveChild />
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
            </div>
        </ScrollArea.Root>
        <div aria-hidden="true" data-test="sidebar-fade-top" class:opacity-100={canScrollUp} class="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-sidebar to-transparent opacity-0"></div>
        <div aria-hidden="true" data-test="sidebar-fade-bottom" class:opacity-100={canScrollDown} class="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-sidebar to-transparent opacity-0"></div>
    </Sidebar.Content>

    <Sidebar.Footer>
        <NavFooter items={footerNavItems} />
        <NavUser />
    </Sidebar.Footer>
</Sidebar.Root>
{@render children?.()}
