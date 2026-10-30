<script lang="ts">
    import type { Snippet } from 'svelte';
    import AppLayout from '@/layouts/app/AppSidebarLayout.svelte';
    import type { BreadcrumbItem } from '@/types';
    import { page, Link } from '@inertiajs/svelte';
    import * as Dialog from '@/components/ui/dialog';
    import { buttonVariants } from '@/components/ui/button';

    let {
        breadcrumbs = [],
        children,
    }: {
        breadcrumbs?: BreadcrumbItem[];
        children?: Snippet;
    } = $props();
    let warningOpen = $state(Boolean(page.props.maintenanceWarning));
</script>

<AppLayout {breadcrumbs}>
    {@render children?.()}
</AppLayout>

<Dialog.Root bind:open={warningOpen}>
    <Dialog.Content>
        <Dialog.Header>
            <Dialog.Title>Maintenance records need attention</Dialog.Title>
            <Dialog.Description>Maintenance state is inconsistent and has not been acknowledged. Review the observed state and record an explanation on the System health &amp; maintenance page.</Dialog.Description>
        </Dialog.Header>
        <Dialog.Footer>
            <Dialog.Close class={buttonVariants({ variant: 'outline' })}>Close</Dialog.Close>
            <Link href="/admin/maintenance" class={buttonVariants()} onclick={() => (warningOpen = false)}>Review maintenance</Link>
        </Dialog.Footer>
    </Dialog.Content>
</Dialog.Root>
