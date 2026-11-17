<script
    lang="ts"
    generics="TFeatures extends TableFeatures, TData extends RowData"
>
    import ArrowDownIcon from '@lucide/svelte/icons/arrow-down';
    import ArrowDownUpIcon from '@lucide/svelte/icons/arrow-down-up';
    import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
    import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
    import { FlexRender } from '@tanstack/svelte-table';
    import type {
        Cell,
        Header,
        PaginationState,
        RowData,
        SvelteTable,
        TableFeatures,
    } from '@tanstack/svelte-table';
    import { onDestroy, type Snippet } from 'svelte';
    import * as Table from '@/components/ui/table';
    import { Card } from '@/components/ui/card';
    import { Button } from '@/components/ui/button';
    import {
        DropdownMenu,
        DropdownMenuCheckboxItem,
        DropdownMenuContent,
        DropdownMenuTrigger,
    } from '@/components/ui/dropdown-menu';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import * as Popover from '@/components/ui/popover';
    import * as Select from '@/components/ui/select';
    let {
        table,
        emptyMessage,
        header: renderHeader,
        cell,
        headClass,
        cellClass,
        cellTitle,
        filterColumn,
        filterLabel,
        filterPlaceholder,
        server,
        filterControls: renderFilters,
    }: {
        table: SvelteTable<TFeatures, TData>;
        emptyMessage: string;
        header?: Snippet<[Header<TFeatures, TData>]>;
        cell?: Snippet<[Cell<TFeatures, TData>]>;
        headClass?: (columnId: string) => string;
        cellClass?: (columnId: string) => string;
        cellTitle?: (cell: Cell<TFeatures, TData>) => string | undefined;
        filterColumn?: string;
        filterLabel?: string;
        filterPlaceholder?: string;
        server?: {
            currentPage: number;
            lastPage: number;
            perPage: number;
            total: number;
            search: string;
            sort: string;
            direction: 'asc' | 'desc';
            sortableColumns: string[];
            onSearch: (value: string) => void;
            onPageChange: (page: number) => void;
            onPerPageChange: (perPage: number) => void;
            onSort: (column: string) => void;
        };
        filterControls?: Snippet;
    } = $props();
    let searchText = $state('');
    let searchTimeout: ReturnType<typeof setTimeout>;
    const filterId = $props.id();
    onDestroy(() => clearTimeout(searchTimeout));
    $effect(() => {
        searchText = server?.search ?? '';
    });
    const page = () =>
        ((
            table.atoms as { pagination?: { get: () => PaginationState } }
        ).pagination?.get().pageIndex ?? 0) + 1;
    const pageSize = () =>
        (table.atoms as { pagination?: { get: () => PaginationState } })
            .pagination?.get().pageSize ?? 10;
    const pageSizes = [5, 10, 20, 50, 100];
    const pageSizeId = `${filterId}-page-size`;
</script>

{#if filterColumn || renderFilters || 'getVisibleLeafColumns' in table}
    <div class="flex flex-wrap items-end justify-between gap-3">
        {#if filterColumn}
            {@const column = table.getColumn(filterColumn)}
            {#if server || (column && 'setFilterValue' in column && 'getFilterValue' in column)}
                <div class="grid max-w-sm gap-1">
                    <Label for={`${filterId}-${filterColumn}`}>
                        {filterLabel ?? 'Search'}
                    </Label>
                    <Input
                        id={`${filterId}-${filterColumn}`}
                        value={server ? searchText : column && 'getFilterValue' in column ? String(column.getFilterValue() ?? '') : ''}
                        placeholder={filterPlaceholder}
                        oninput={(event) => {
                            if (server) {
                                searchText = event.currentTarget.value;
                                clearTimeout(searchTimeout);
                                searchTimeout = setTimeout(() => server.onSearch(searchText), 300);
                            } else if (column && 'setFilterValue' in column) {
                                column.setFilterValue(event.currentTarget.value);
                                if ('firstPage' in table) table.firstPage();
                            }
                        }}
                    />
                </div>
            {/if}
        {/if}
        {#if renderFilters}
            <Popover.Root>
                <Popover.Trigger>
                    {#snippet child({ props })}<Button {...props} variant="outline" size="sm">Filters <ChevronDownIcon /></Button>{/snippet}
                </Popover.Trigger>
                <Popover.Content align="end" class="w-[min(42rem,calc(100vw-2rem))]">
                    {@render renderFilters()}
                </Popover.Content>
            </Popover.Root>
        {/if}
        {#if 'getVisibleLeafColumns' in table}
        <DropdownMenu>
            <DropdownMenuTrigger>
                {#snippet child({ props })}<Button
                        {...props}
                        variant="outline"
                        size="sm"
                    >
                        Columns
                    </Button>{/snippet}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {#each table.getAllLeafColumns() as column (column.id)}
                    {#if 'getCanHide' in column && 'getIsVisible' in column && 'toggleVisibility' in column && column.getCanHide()}
                        <DropdownMenuCheckboxItem
                            checked={column.getIsVisible()}
                            onCheckedChange={(checked) =>
                                column.toggleVisibility(checked)}
                            disabled={column.getIsVisible() &&
                                table.getVisibleLeafColumns().length === 1}
                        >
                            {typeof column.columnDef.header === 'string'
                                ? column.columnDef.header
                                : column.id}
                        </DropdownMenuCheckboxItem>
                    {/if}
                {/each}
            </DropdownMenuContent>
        </DropdownMenu>
        {/if}
    </div>
{/if}
<Card>
    <Table.Root>
        <Table.Header>
            {#each table.getHeaderGroups() as group (group.id)}
                <Table.Row>
                    {#each group.headers as header (header.id)}
                        <Table.Head
                            colspan={header.colSpan}
                            class={headClass?.(header.column.id)}
                            aria-sort={server
                                ? server.sort === header.column.id
                                    ? server.direction === 'asc' ? 'ascending' : 'descending'
                                    : 'none'
                                : 'getIsSorted' in header.column
                                ? header.column.getIsSorted() === 'asc'
                                    ? 'ascending'
                                    : header.column.getIsSorted() === 'desc'
                                    ? 'descending'
                                    : 'none'
                                : undefined}
                        >
                            {#if !header.isPlaceholder}
                                {#if server ? server.sortableColumns.includes(header.column.id) : 'getCanSort' in header.column && 'getToggleSortingHandler' in header.column && 'getIsSorted' in header.column && header.column.getCanSort()}
                                    <span class="inline-flex items-center gap-1">
                                        {#if renderHeader}{@render renderHeader(header)}{:else}<FlexRender {header} />{/if}
                                        <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        onclick={server ? () => server.onSort(header.column.id) : 'getToggleSortingHandler' in header.column ? header.column.getToggleSortingHandler() : undefined}
                                        aria-label={`Sort by ${typeof header.column.columnDef.header === 'string' ? header.column.columnDef.header : header.column.id}`}
                                    >
                                        {#if server ? server.sort === header.column.id && server.direction === 'asc' : 'getIsSorted' in header.column && header.column.getIsSorted() === 'asc'}
                                            <ArrowUpIcon />
                                        {:else if server ? server.sort === header.column.id && server.direction === 'desc' : 'getIsSorted' in header.column && header.column.getIsSorted() === 'desc'}
                                            <ArrowDownIcon />
                                        {:else}
                                            <ArrowDownUpIcon />
                                        {/if}
                                        </Button>
                                    </span>
                                {:else if renderHeader}{@render renderHeader(header)}{:else}<FlexRender {header} />{/if}
                            {/if}
                        </Table.Head>
                    {/each}
                </Table.Row>
            {/each}
        </Table.Header>
        <Table.Body>
            {#each table.getRowModel().rows as row (row.id)}
                <Table.Row>
                    {#each 'getVisibleCells' in row ? row.getVisibleCells() : row.getAllCells() as currentCell (currentCell.id)}
                        <Table.Cell
                            class={cellClass?.(currentCell.column.id)}
                            title={cellTitle?.(currentCell)}
                        >
                            {#if cell}{@render cell(currentCell)}{:else}<FlexRender cell={currentCell} />{/if}
                        </Table.Cell>
                    {/each}
                </Table.Row>
            {:else}
                <Table.Row>
                    <Table.Cell
                        colspan={'getVisibleLeafColumns' in table
                            ? table.getVisibleLeafColumns().length
                            : table.getAllLeafColumns().length}
                        class="py-8 text-center text-muted-foreground"
                    >
                        {emptyMessage}
                    </Table.Cell>
                </Table.Row>
            {/each}
        </Table.Body>
    </Table.Root>
</Card>
{#if server}
    <div class="flex flex-wrap items-center justify-between gap-3 text-sm">
        <div class="flex items-center gap-3">
            <span>{server.total} rows · Page {server.currentPage} of {Math.max(1, server.lastPage)}</span>
            <div class="flex items-center gap-2">
                <Label for={pageSizeId}>Rows per page</Label>
                <Select.Root type="single" value={String(server.perPage)} onValueChange={(value) => server.onPerPageChange(Number(value))}>
                    <Select.Trigger id={pageSizeId} class="w-20"><Select.Value /></Select.Trigger>
                    <Select.Content><Select.Group>{#each pageSizes as size}<Select.Item value={String(size)} label={String(size)}>{size}</Select.Item>{/each}</Select.Group></Select.Content>
                </Select.Root>
            </div>
        </div>
        <div class="flex gap-2">
            <Button variant="outline" size="sm" disabled={server.currentPage <= 1} onclick={() => server.onPageChange(server.currentPage - 1)}>Previous</Button>
            <Button variant="outline" size="sm" disabled={server.currentPage >= server.lastPage} onclick={() => server.onPageChange(server.currentPage + 1)}>Next</Button>
        </div>
    </div>
{:else if 'getCanPreviousPage' in table && 'getCanNextPage' in table && 'getPageCount' in table && 'previousPage' in table && 'nextPage' in table && 'getRowCount' in table && 'setPageSize' in table}
    <div
        class="flex flex-wrap items-center justify-between gap-3 text-sm"
    >
        <div class="flex items-center gap-3">
            <span>{table.getRowCount()} rows · Page {page()} of {Math.max(1, table.getPageCount())}</span>
            <div class="flex items-center gap-2">
                <Label for={pageSizeId}>Rows per page</Label>
                <Select.Root type="single" value={String(pageSize())} onValueChange={(value) => { table.setPageSize(Number(value)); if ('firstPage' in table) table.firstPage(); }}>
                    <Select.Trigger id={pageSizeId} class="w-20"><Select.Value /></Select.Trigger>
                    <Select.Content><Select.Group>{#each pageSizes as size}<Select.Item value={String(size)} label={String(size)}>{size}</Select.Item>{/each}</Select.Group></Select.Content>
                </Select.Root>
            </div>
        </div>
        <div class="flex gap-2">
            <Button
                variant="outline"
                size="sm"
                disabled={!table.getCanPreviousPage()}
                onclick={() => table.previousPage()}
            >
                Previous
            </Button>
            <Button
                variant="outline"
                size="sm"
                disabled={!table.getCanNextPage()}
                onclick={() => table.nextPage()}
            >
                Next
            </Button>
        </div>
    </div>
{/if}
