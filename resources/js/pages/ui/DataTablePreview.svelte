<script lang="ts">
    import { columnVisibilityFeature, createPaginatedRowModel, createTable, FlexRender, rowPaginationFeature, tableFeatures, type ColumnDef } from '@tanstack/svelte-table';
    import { DataTable } from '@/components/ui/data-table';

    type Row = { name: string; status: string };
    const features = tableFeatures({ columnVisibilityFeature, rowPaginationFeature, paginatedRowModel: createPaginatedRowModel() });
    const columns: ColumnDef<typeof features, Row>[] = [
        { accessorKey: 'name', header: 'Name' },
        { accessorKey: 'status', header: 'Status' },
    ];
    const data: Row[] = [{ name: 'Example', status: 'Active' }];
    const table = createTable({ features, columns, data, initialState: { pagination: { pageIndex: 0, pageSize: 10 } } });
</script>

<DataTable {table} emptyMessage="No rows found.">
    {#snippet header(header)}<FlexRender {header} />{/snippet}
    {#snippet cell(cell)}{cell.getValue()}{/snippet}
</DataTable>
