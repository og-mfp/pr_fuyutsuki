<script lang="ts">
    import { Link, page } from '@inertiajs/svelte';
    import { columnVisibilityFeature, createTable, FlexRender, tableFeatures, type ColumnDef } from '@tanstack/svelte-table';
    import AppHead from '@/components/AppHead.svelte';
    import { Button } from '@/components/ui/button';
    import { DataTable } from '@/components/ui/data-table';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import { can } from '@/lib/can';
    import { index as groupsRoute } from '@/routes/admin/groups';

    type Permission = { id: number; slug: string; name: string; description: string | null; groups: { id: number; name: string }[] };
    let { catalog, permissions, stale }: { catalog: Record<string, string[]>; permissions: Permission[]; stale: string[] } = $props();
    let query = $state('');
    let pageNumber = $state(1);
    const rows = $derived([
        ...Object.entries(catalog).flatMap(([domain, slugs]) => slugs.map((slug) => ({ domain, slug, permission: permissions.find((entry) => entry.slug === slug), stale: false }))),
        ...stale.map((slug) => ({ domain: slug.split('.')[0], slug, permission: permissions.find((entry) => entry.slug === slug), stale: true })),
    ]);
    const filtered = $derived(rows.filter((row) => `${row.domain} ${row.slug} ${row.permission?.name ?? ''} ${row.permission?.description ?? ''}`.toLowerCase().includes(query.toLowerCase())));
    const currentPage = $derived(Math.min(pageNumber, Math.max(1, Math.ceil(filtered.length / 10))));
    const visible = $derived(filtered.slice((currentPage - 1) * 10, currentPage * 10));
    type CatalogRow = (typeof rows)[number];
    const features = tableFeatures({ columnVisibilityFeature });
    const columns: ColumnDef<typeof features, CatalogRow>[] = [
        { accessorKey: 'domain', header: 'Domain' },
        { accessorKey: 'slug', header: 'Capability' },
        { id: 'description', accessorFn: (row) => row.permission?.description ?? row.permission?.name ?? '—', header: 'Description' },
        { id: 'groups', accessorFn: (row) => row.permission?.groups.map((group) => group.name).join(', ') || 'None', header: 'Assigned groups' },
        { id: 'status', accessorFn: (row) => row.stale ? 'Inactive' : row.permission ? 'Registered' : 'Not synchronized', header: 'Status' },
    ];
    const table = createTable({ features, columns, get data() { return visible; }, getRowId: (row) => row.slug });
</script>

<AppHead title="Permissions" />
<div class="space-y-6 p-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-semibold">Permission catalog</h1>
        {#if can(page.props.auth.user.permissions, 'groups.view') && can(page.props.auth.user.permissions, 'permissions.assign')}
            <Link href={groupsRoute()} class="text-sm underline">Assign permissions to groups</Link>
        {/if}
    </div>
    <p class="text-sm text-muted-foreground">Permissions define what group members can do. Assign capabilities through group management; restricted capabilities can only be changed by an administrator who holds them.</p>
    <div class="max-w-sm space-y-1"><Label for="permission-search">Search permissions</Label><Input id="permission-search" bind:value={query} oninput={() => (pageNumber = 1)} placeholder="Domain or capability" /></div>
    <div class="rounded-lg border">
        <DataTable {table} emptyMessage="No permissions found." cellClass={(id) => id === 'domain' ? 'capitalize' : ''}>
            {#snippet header(header)}<FlexRender {header} />{/snippet}
            {#snippet cell(cell)}{#if cell.column.id === 'slug'}<code>{cell.getValue()}</code>{:else}{cell.getValue()}{/if}{/snippet}
        </DataTable>
    </div>
    <div class="flex items-center justify-between text-sm">
        <p>{filtered.length} permission{filtered.length === 1 ? '' : 's'} · Page {currentPage} of {Math.max(1, Math.ceil(filtered.length / 10))}</p>
        <div class="flex gap-2"><Button variant="outline" size="sm" disabled={currentPage === 1} onclick={() => (pageNumber = currentPage - 1)}>Previous</Button><Button variant="outline" size="sm" disabled={currentPage * 10 >= filtered.length} onclick={() => (pageNumber = currentPage + 1)}>Next</Button></div>
    </div>
</div>
