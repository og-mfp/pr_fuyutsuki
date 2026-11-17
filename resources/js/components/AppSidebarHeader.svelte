<script lang="ts">
    import { page } from '@inertiajs/svelte';
    import type { Snippet } from 'svelte';
    import Breadcrumbs from '@/components/Breadcrumbs.svelte';
    import { SidebarTrigger } from '@/components/ui/sidebar';
    import type { BreadcrumbItem } from '@/types';

    let {
        breadcrumbs = [],
        actions,
    }: {
        breadcrumbs?: BreadcrumbItem[];
        actions?: Snippet;
    } = $props();
</script>

{#if page.props.maintenanceActive === true}
    <div role="status" class="w-full border-b border-destructive/20 bg-destructive px-4 py-2 text-center text-sm font-medium text-destructive-foreground">
        Maintenance mode is active. Some features may be unavailable.
    </div>
{/if}
{#each (page.props.maintenanceAnnouncements ?? []) as notice (notice.id)}
    <div role="status" class="w-full border-b bg-muted px-4 py-2 text-center text-sm">
        <strong>Scheduled System Maintenance:</strong> {notice.public_message} {new Date(notice.scheduled_start_at).toLocaleString()} ({Intl.DateTimeFormat().resolvedOptions().timeZone}).
    </div>
{/each}
<header
    class="relative z-10 mx-3 mt-3 mb-5 flex h-16 shrink-0 items-center gap-2 rounded-xl border border-border bg-background px-6 shadow-sm transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4"
>
    <div class="flex items-center gap-2">
        <SidebarTrigger class="-ml-1" />
        {#if breadcrumbs && breadcrumbs.length > 0}
            <Breadcrumbs {breadcrumbs} />
        {/if}
    </div>
    <div class="ml-auto flex items-center gap-2">
        {@render actions?.()}
    </div>
</header>
