<script lang="ts">
    import { page } from '@inertiajs/svelte';
    import type { Snippet } from 'svelte';
    import AppLayout from '@/layouts/app/AppSidebarLayout.svelte';
    import type { BreadcrumbItem } from '@/types';

    let {
        breadcrumbs = [],
        children,
    }: {
        breadcrumbs?: BreadcrumbItem[];
        children?: Snippet;
    } = $props();
    const currentBreadcrumbs = $derived(breadcrumbs.length ? breadcrumbs : page.component.startsWith('ui/') ? [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'UI component catalog', href: '/admin/ui' },
        ...(page.component === 'ui/Index' ? [] : [{ title: page.component.split('/').at(-1)?.replace(/([a-z])([A-Z])/g, '$1 $2') ?? 'Component', href: page.url }]),
    ] : []);
</script>

<AppLayout breadcrumbs={currentBreadcrumbs}>
    {@render children?.()}
</AppLayout>
