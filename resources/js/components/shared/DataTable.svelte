<script
    lang="ts"
    generics="TFeatures extends TableFeatures, TData extends RowData"
>
    import ArrowDownIcon from '@lucide/svelte/icons/arrow-down';
    import ArrowDownUpIcon from '@lucide/svelte/icons/arrow-down-up';
    import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
    import Columns3Icon from '@lucide/svelte/icons/columns-3';
    import ListFilterIcon from '@lucide/svelte/icons/list-filter';
    import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
    import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
    import ChevronsLeftIcon from '@lucide/svelte/icons/chevrons-left';
    import ChevronsRightIcon from '@lucide/svelte/icons/chevrons-right';
    import { FlexRender } from '@tanstack/svelte-table';
    import type {
        Cell,
        Header,
        PaginationState,
        RowData,
        SvelteTable,
        TableFeatures,
    } from '@tanstack/svelte-table';
    import { onDestroy, onMount, type Snippet } from 'svelte';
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
    import * as Popover from '@/components/ui/popover';
    import * as Select from '@/components/ui/select';
    import * as Drawer from '@/components/ui/drawer';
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
        activeFilterCount = 0,
        server,
        filterControls: renderFilters,
        actions: renderActions,
        exportCsv,
        exportLinks = [],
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
        activeFilterCount?: number;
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
        actions?: Snippet;
        exportCsv?: string;
        exportLinks?: { label: string; href: string }[];
    } = $props();
    let searchText = $state('');
    let smallScreen = $state(false);
    let searchTimeout: ReturnType<typeof setTimeout>;
    const filterId = $props.id();
    onMount(() => {
        const media = window.matchMedia('(max-width: 767px)');
        const update = () => (smallScreen = media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    });
    onDestroy(() => clearTimeout(searchTimeout));
    const serverSearch = $derived(server?.search ?? '');
    $effect(() => {
        searchText = serverSearch;
    });
    const page = () =>
        ((
            table.atoms as { pagination?: { get: () => PaginationState } }
        ).pagination?.get().pageIndex ?? 0) + 1;
    const pageSize = () =>
        (table.atoms as { pagination?: { get: () => PaginationState } })
            .pagination?.get().pageSize ?? 10;
    const pageSizes = $derived(
        [...new Set([5, 10, 20, 25, 50, 100, server?.perPage ?? pageSize()])]
            .sort((a, b) => a - b),
    );
    const pageSizeItems = $derived(pageSizes.map((size) => ({ value: String(size), label: `${size} rows` })));
    const pageSizeId = `${filterId}-page-size`;
    const paginationPages = (current: number, last: number): (number | 'ellipsis')[] => {
        const visible = [...new Set([1, current - 1, current, current + 1, last])]
            .filter((value) => value >= 1 && value <= last)
            .sort((a, b) => a - b);
        return visible.flatMap((value, index) =>
            index > 0 && value - visible[index - 1] > 1
                ? ['ellipsis', value]
                : [value],
        );
    };
    function downloadCsv() {
        const columns = ('getVisibleLeafColumns' in table ? table.getVisibleLeafColumns() : table.getAllLeafColumns()).filter((column) => column.accessorFn);
        const rows = table.getPrePaginatedRowModel().rows;
        const escape = (value: unknown) => {
            let text = String(value ?? '');
            if (/^[\s\u0000-\u001f]*[=+\-@\t\r]/.test(text)) text = `'${text}`;
            return `"${text.replaceAll('"', '""')}"`;
        };
        const csv = [
            columns.map((column) => escape(typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id)).join(','),
            ...rows.map((row) => columns.map((column) => escape(row.getValue(column.id))).join(',')),
        ].join('\r\n');
        const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = exportCsv ?? 'export.csv';
        link.click();
        URL.revokeObjectURL(url);
    }
</script>

<div class="min-w-0 space-y-4">
{#if filterColumn || renderFilters || renderActions || exportCsv || exportLinks.length || 'getVisibleLeafColumns' in table}
    <div class="flex flex-wrap items-end gap-3">
        {#if filterColumn}
            {@const column = table.getColumn(filterColumn)}
            {#if server || (column && 'setFilterValue' in column && 'getFilterValue' in column)}
                <div class="grid min-w-0 max-w-sm flex-1 basis-48 gap-1">

                    <Input
                        id={`${filterId}-${filterColumn}`}
                        aria-label={filterLabel ?? filterPlaceholder ?? 'Filter rows'}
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
        <div class="ml-auto flex max-w-full flex-wrap items-center justify-end gap-3">
        {#if renderFilters}
            {#if smallScreen}
                <Drawer.Root>
                    <Drawer.Trigger>
                        {#snippet child({ props })}<Button {...props} variant="outline" size={activeFilterCount > 0 ? 'default' : 'icon'} aria-label={activeFilterCount > 0 ? `Filters, ${activeFilterCount} active` : 'Filters'}><ListFilterIcon />{#if activeFilterCount > 0}<span class="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs text-primary-foreground" aria-hidden="true">{activeFilterCount}</span>{/if}</Button>{/snippet}
                    </Drawer.Trigger>
                    <Drawer.Content class="max-h-[85dvh] w-full overflow-y-auto">
                        <Drawer.Header><Drawer.Title>Filters</Drawer.Title></Drawer.Header>
                        <div class="p-4 pt-0">{@render renderFilters()}</div>
                    </Drawer.Content>
                </Drawer.Root>
            {:else}
                <Popover.Root>
                    <Popover.Trigger>
                        {#snippet child({ props })}<Button {...props} variant="outline" size={activeFilterCount > 0 ? 'default' : 'icon'} aria-label={activeFilterCount > 0 ? `Filters, ${activeFilterCount} active` : 'Filters'}><ListFilterIcon />{#if activeFilterCount > 0}<span class="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs text-primary-foreground" aria-hidden="true">{activeFilterCount}</span>{/if}</Button>{/snippet}
                    </Popover.Trigger>
                    <Popover.Content align="end" class="w-[min(22rem,calc(100vw-2rem))]">
                        {@render renderFilters()}
                    </Popover.Content>
                </Popover.Root>
            {/if}
        {/if}
        {#if exportCsv && !server}<Button variant="outline" onclick={downloadCsv}>Export CSV</Button>{/if}
        {#each exportLinks as exportLink}<Button variant="outline" href={exportLink.href}>{exportLink.label}</Button>{/each}
        {#if 'getVisibleLeafColumns' in table}
        <DropdownMenu>
            <DropdownMenuTrigger>
                {#snippet child({ props })}<Button
                        {...props}
                        variant="outline"
                        size="icon"
                        aria-label="Columns"
                    >
                        <Columns3Icon />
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
        {#if renderActions}{@render renderActions()}{/if}
        </div>
    </div>
{/if}
<Card class="py-0">
    <Table.Root class="min-w-max md:min-w-full">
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
                                        class="whitespace-nowrap"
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
    <div class="flex flex-wrap items-center justify-center gap-3 text-sm md:justify-between">
        <div class="flex items-center gap-3">
            <div class="flex items-center gap-2">
                <Select.Root type="single" items={pageSizeItems} value={String(server.perPage)} onValueChange={(value) => server.onPerPageChange(Number(value))}>
                    <Select.Trigger id={pageSizeId} aria-label="Rows per page" class="w-28"><Select.Value /></Select.Trigger>
                    <Select.Content><Select.Group>{#each pageSizes as size}<Select.Item value={String(size)} label={`${size} rows`}>{size} rows</Select.Item>{/each}</Select.Group></Select.Content>
                </Select.Root>
                <span>of {server.total} in total</span>
            </div>
        </div>
        <div class="flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" class="whitespace-nowrap" aria-label="Go to first page" disabled={server.currentPage <= 1} onclick={() => server.onPageChange(1)}><ChevronsLeftIcon /></Button>
            <Button variant="ghost" size="icon-sm" class="whitespace-nowrap" aria-label="Go to previous page" disabled={server.currentPage <= 1} onclick={() => server.onPageChange(server.currentPage - 1)}><ChevronLeftIcon /></Button>
            {#each paginationPages(server.currentPage, Math.max(1, server.lastPage)) as item, index (`${item}-${index}`)}
                {#if item === 'ellipsis'}<span class="px-1" aria-hidden="true">…</span>{:else}<Button variant={item === server.currentPage ? 'outline' : 'ghost'} size="sm" class="whitespace-nowrap" aria-label={`Go to page ${item}`} aria-current={item === server.currentPage ? 'page' : undefined} onclick={() => server.onPageChange(item)}>{item}</Button>{/if}
            {/each}
            <Button variant="ghost" size="icon-sm" class="whitespace-nowrap" aria-label="Go to next page" disabled={server.currentPage >= server.lastPage} onclick={() => server.onPageChange(server.currentPage + 1)}><ChevronRightIcon /></Button>
            <Button variant="ghost" size="icon-sm" class="whitespace-nowrap" aria-label="Go to last page" disabled={server.currentPage >= server.lastPage} onclick={() => server.onPageChange(server.lastPage)}><ChevronsRightIcon /></Button>
        </div>
    </div>
{:else if 'getCanPreviousPage' in table && 'getCanNextPage' in table && 'getPageCount' in table && 'previousPage' in table && 'nextPage' in table && 'getRowCount' in table && 'setPageSize' in table && 'setPageIndex' in table}
    <div
        class="flex flex-wrap items-center justify-center gap-3 text-sm md:justify-between"
    >
        <div class="flex items-center gap-3">
            <Select.Root type="single" items={pageSizeItems} value={String(pageSize())} onValueChange={(value) => { table.setPageSize(Number(value)); if ('firstPage' in table) table.firstPage(); }}>
                <Select.Trigger id={pageSizeId} aria-label="Rows per page" class="w-28"><Select.Value /></Select.Trigger>
                <Select.Content><Select.Group>{#each pageSizes as size}<Select.Item value={String(size)} label={`${size} rows`}>{size} rows</Select.Item>{/each}</Select.Group></Select.Content>
            </Select.Root>
            <span>of {table.getRowCount()} in total</span>
        </div>
        <div class="flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" class="whitespace-nowrap" aria-label="Go to first page" disabled={!table.getCanPreviousPage()} onclick={() => table.setPageIndex(0)}><ChevronsLeftIcon /></Button>
            <Button variant="ghost" size="icon-sm" class="whitespace-nowrap" aria-label="Go to previous page" disabled={!table.getCanPreviousPage()} onclick={() => table.previousPage()}><ChevronLeftIcon /></Button>
            {#each paginationPages(page(), Math.max(1, table.getPageCount())) as item, index (`${item}-${index}`)}
                {#if item === 'ellipsis'}<span class="px-1" aria-hidden="true">…</span>{:else}<Button variant={item === page() ? 'outline' : 'ghost'} size="sm" class="whitespace-nowrap" aria-label={`Go to page ${item}`} aria-current={item === page() ? 'page' : undefined} onclick={() => table.setPageIndex(item - 1)}>{item}</Button>{/if}
            {/each}
            <Button variant="ghost" size="icon-sm" class="whitespace-nowrap" aria-label="Go to next page" disabled={!table.getCanNextPage()} onclick={() => table.nextPage()}><ChevronRightIcon /></Button>
            <Button variant="ghost" size="icon-sm" class="whitespace-nowrap" aria-label="Go to last page" disabled={!table.getCanNextPage()} onclick={() => table.setPageIndex(table.getPageCount() - 1)}><ChevronsRightIcon /></Button>
        </div>
    </div>
{/if}
</div>
