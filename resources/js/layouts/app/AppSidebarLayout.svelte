<script lang="ts">
    import { page } from '@inertiajs/svelte';
    import type { Snippet } from 'svelte';
    import { MediaQuery } from 'svelte/reactivity';
    import AppSidebar from '@/components/AppSidebar.svelte';
    import AppSidebarHeader from '@/components/AppSidebarHeader.svelte';
    import * as Sidebar from '@/components/ui/sidebar';
    import { Toaster } from '@/components/ui/sonner';
    import ScrollToTop from '@/components/shared/ScrollToTop.svelte';
    import { themeState } from '@/lib/theme.svelte';
    const { resolvedAppearance } = themeState();
    const compact = new MediaQuery('(min-width: 768px) and (max-width: 1023px)');
    let sidebarOpen = $state(page.props.sidebarOpen);

    $effect(() => {
        sidebarOpen = compact.current ? false : page.props.sidebarOpen;
    });
    import type { BreadcrumbItem } from '@/types';

    let {
        breadcrumbs = [],
        headerActions,
        workspaceMode = false,
        children,
    }: {
        breadcrumbs?: BreadcrumbItem[];
        headerActions?: Snippet;
        workspaceMode?: boolean;
        children?: Snippet;
    } = $props();
</script>

<Sidebar.Provider bind:open={sidebarOpen} data-main-layout>
    <AppSidebar />
    <Sidebar.Inset
        class="min-w-0 overflow-x-clip bg-muted/30 {workspaceMode ? 'flex h-svh flex-col overflow-hidden' : ''}"
    >
        <AppSidebarHeader {breadcrumbs} actions={headerActions} />
        <div
            data-slot="app-page-content"
            class="min-w-0 flex-1 {workspaceMode ? 'flex min-h-0 flex-col overflow-hidden' : 'mx-3 mb-3 rounded-xl border border-border bg-background shadow-sm'}"
        >
            {@render children?.()}
        </div>
    </Sidebar.Inset>
    <ScrollToTop />
    <Toaster theme={resolvedAppearance()} richColors />
</Sidebar.Provider>
