<script lang="ts">
    import type { Snippet } from 'svelte';
    import AppContent from '@/components/AppContent.svelte';
    import AppShell from '@/components/AppShell.svelte';
    import AppSidebar from '@/components/AppSidebar.svelte';
    import AppSidebarHeader from '@/components/AppSidebarHeader.svelte';
    import { Toaster } from '@/components/ui/sonner';
    import { themeState } from '@/lib/theme.svelte';
    const { resolvedAppearance } = themeState();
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

<AppShell variant="sidebar">
    <AppSidebar />
    <AppContent
        variant="sidebar"
        class="min-w-0 overflow-x-clip bg-muted/30 {workspaceMode ? 'flex h-svh flex-col overflow-hidden' : ''}"
    >
        <AppSidebarHeader {breadcrumbs} actions={headerActions} />
        <div
            data-slot="app-page-content"
            class="min-w-0 flex-1 {workspaceMode ? 'flex min-h-0 flex-col overflow-hidden' : 'mx-3 mb-3 rounded-xl border border-border bg-background shadow-sm'}"
        >
            {@render children?.()}
        </div>
    </AppContent>
    <Toaster theme={resolvedAppearance()} richColors />
</AppShell>
