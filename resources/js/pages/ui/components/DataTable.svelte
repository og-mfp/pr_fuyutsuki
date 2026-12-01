<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Data Table", href: "/admin/ui/data-table" }] };
</script>

<script lang="ts">
    import {
        columnFilteringFeature,
        columnVisibilityFeature,
        createFilteredRowModel,
        createPaginatedRowModel,
        createSortedRowModel,
        createTable,
        FlexRender,
        rowPaginationFeature,
        rowSortingFeature,
        tableFeatures,
        type ColumnDef,
    } from '@tanstack/svelte-table';
    import DataTable from '@/components/shared/DataTable.svelte';
    import { Button } from '@/components/ui/button';
    let actionCount = $state(0);
    type Row = { name: string; status: string };
    const features = tableFeatures({
        columnFilteringFeature,
        filteredRowModel: createFilteredRowModel(),
        columnVisibilityFeature,
        rowSortingFeature,
        sortedRowModel: createSortedRowModel(),
        rowPaginationFeature,
        paginatedRowModel: createPaginatedRowModel(),
    });
    const columns: ColumnDef<typeof features, Row>[] = [
        {
            accessorKey: 'name',
            header: 'Name',
            filterFn: (row, _id, value: string) =>
                row.original.name.toLowerCase().includes(value.toLowerCase()),
        },
        { accessorKey: 'status', header: 'Status' },
    ];
    const data: Row[] = [
        { name: 'Ada', status: 'Active' },
        { name: 'Grace', status: 'Pending' },
        { name: 'Linus', status: 'Active' },
        { name: 'Margaret', status: 'Archived' },
        { name: 'Alan', status: 'Active' },
        { name: '=1+1', status: 'Pending, "review"' },
    ];
    const table = createTable({
        features,
        columns,
        data,
        initialState: { pagination: { pageIndex: 0, pageSize: 2 } },
    });

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import {
        columnFilteringFeature,
        columnVisibilityFeature,
        createFilteredRowModel,
        createPaginatedRowModel,
        createSortedRowModel,
        createTable,
        FlexRender,
        rowPaginationFeature,
        rowSortingFeature,
        tableFeatures,
        type ColumnDef,
    } from '@tanstack/svelte-table';
    import DataTable from '@/components/shared/DataTable.svelte';
    import { Button } from '@/components/ui/button';
    let actionCount = $state(0);
    type Row = { name: string; status: string };
    const features = tableFeatures({
        columnFilteringFeature,
        filteredRowModel: createFilteredRowModel(),
        columnVisibilityFeature,
        rowSortingFeature,
        sortedRowModel: createSortedRowModel(),
        rowPaginationFeature,
        paginatedRowModel: createPaginatedRowModel(),
    });
    const columns: ColumnDef<typeof features, Row>[] = [
        {
            accessorKey: 'name',
            header: 'Name',
            filterFn: (row, _id, value: string) =>
                row.original.name.toLowerCase().includes(value.toLowerCase()),
        },
        { accessorKey: 'status', header: 'Status' },
    ];
    const data: Row[] = [
        { name: 'Ada', status: 'Active' },
        { name: 'Grace', status: 'Pending' },
        { name: 'Linus', status: 'Active' },
        { name: 'Margaret', status: 'Archived' },
        { name: 'Alan', status: 'Active' },
        { name: '=1+1', status: 'Pending, "review"' },
    ];
    const table = createTable({
        features,
        columns,
        data,
        initialState: { pagination: { pageIndex: 0, pageSize: 2 } },
    });
<\x2fscript>

<DataTable
    {table}
    filterColumn="name"
    filterLabel="Filter names"
    filterPlaceholder="Search names"
    emptyMessage="No matching names."
    exportCsv="names.csv"
>
    {#snippet actions()}<Button onclick={() => actionCount++}>Example action</Button>{/snippet}
    {#snippet header(header)}<FlexRender {header} />{/snippet}{#snippet cell(
        cell,
    )}{cell.getValue()}{/snippet}
</DataTable>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Sort using the column buttons, filter names, hide columns, and page through results. Empty results and disabled pagination controls are included."
>
    <DataTable
        {table}
        filterColumn="name"
        filterLabel="Filter names"
        filterPlaceholder="Search names"
        emptyMessage="No matching names."
        exportCsv="names.csv"
    >
        {#snippet actions()}<Button onclick={() => actionCount++}>Example action</Button>{/snippet}
        {#snippet header(header)}<FlexRender
                {header}
            />{/snippet}{#snippet cell(cell)}{cell.getValue()}{/snippet}
    </DataTable>
    <p role="status">Example action used {actionCount} times.</p>
</Showcase>
