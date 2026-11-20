<script lang="ts">
    import { columnFilteringFeature, columnVisibilityFeature, createFilteredRowModel, createPaginatedRowModel, createSortedRowModel, createTable, rowPaginationFeature, rowSortingFeature, sortFn_text, tableFeatures } from '@tanstack/svelte-table';
    import DataTable from '../../resources/js/components/shared/DataTable.svelte';
    const features = tableFeatures({ columnFilteringFeature, filteredRowModel: createFilteredRowModel(), columnVisibilityFeature, rowSortingFeature, sortFns: { text: sortFn_text }, sortedRowModel: createSortedRowModel(), rowPaginationFeature, paginatedRowModel: createPaginatedRowModel() });
    const columns = [{ accessorKey: 'name', header: 'Name', filterFn: (row: { original: { name: string } }, _id: string, value: string) => row.original.name.toLowerCase().includes(value.toLowerCase()) }, { accessorKey: 'status', header: 'Status' }];
    const data = [{ name: 'Ada', status: 'Active' }, { name: 'Grace', status: 'Pending' }, { name: 'Linus', status: 'Active' }, { name: 'Margaret', status: 'Archived' }, { name: 'Alan', status: 'Active' }];
    const table = createTable({ features, columns, data, initialState: { pagination: { pageIndex: 0, pageSize: 2 } } });
    const serverTable = createTable({ features: tableFeatures({ columnVisibilityFeature }), columns: [{ accessorKey: 'name', header: 'Name' }], data });
    let search = $state('');
    let page = $state(1);
    let perPage = $state(25);
</script>

<section aria-label="Client table" class="grid min-w-0 gap-4">
    <DataTable {table} emptyMessage="No matching names." filterColumn="name" filterLabel="Filter names" filterPlaceholder="Search names" />
</section>
<section aria-label="Server table" class="grid min-w-0 gap-4">
    <DataTable table={serverTable} emptyMessage="No users." filterColumn="name" filterLabel="Search users" filterPlaceholder="User name" server={{ currentPage: page, lastPage: 8, perPage, total: 200, search, sort: '', direction: 'asc', sortableColumns: ['name'], onSearch: (value) => search = value, onPageChange: (value) => page = value, onPerPageChange: (value) => perPage = value, onSort: () => {} }}>
        {#snippet filterControls()}<p>Extra filters</p>{/snippet}
    </DataTable>
    <output aria-label="Server search">{search}</output>
    <output aria-label="Server page">{page}</output>
</section>
