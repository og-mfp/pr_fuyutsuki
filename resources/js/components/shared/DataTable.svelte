<script
    lang="ts"
    generics="TFeatures extends TableFeatures, TData extends RowData"
>
    import ArrowDownIcon from '@lucide/svelte/icons/arrow-down';
    import ArrowDownUpIcon from '@lucide/svelte/icons/arrow-down-up';
    import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
    import type {
        Cell,
        Header,
        PaginationState,
        RowData,
        SvelteTable,
        TableFeatures,
    } from '@tanstack/svelte-table';
    import type { Snippet } from 'svelte';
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
    }: {
        table: SvelteTable<TFeatures, TData>;
        emptyMessage: string;
        header: Snippet<[Header<TFeatures, TData>]>;
        cell: Snippet<[Cell<TFeatures, TData>]>;
        headClass?: (columnId: string) => string;
        cellClass?: (columnId: string) => string;
        cellTitle?: (cell: Cell<TFeatures, TData>) => string | undefined;
        filterColumn?: string;
        filterLabel?: string;
        filterPlaceholder?: string;
    } = $props();
    const page = () =>
        ((
            table.atoms as { pagination?: { get: () => PaginationState } }
        ).pagination?.get().pageIndex ?? 0) + 1;
</script>

{#if 'getVisibleLeafColumns' in table}
    <div class="flex flex-wrap items-end justify-between gap-3">
        {#if filterColumn}
            {@const column = table.getColumn(filterColumn)}
            {#if column && 'setFilterValue' in column && 'getFilterValue' in column}
                <div class="grid max-w-sm gap-1">
                    <Label for={`table-filter-${filterColumn}`}>
                        {filterLabel ?? 'Search'}
                    </Label>
                    <Input
                        id={`table-filter-${filterColumn}`}
                        value={String(column.getFilterValue() ?? '')}
                        placeholder={filterPlaceholder}
                        oninput={(event) => {
                            column.setFilterValue(
                                event.currentTarget.value,
                            );
                            if ('firstPage' in table) table.firstPage();
                        }}
                    />
                </div>
            {/if}
        {/if}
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
                            aria-sort={'getIsSorted' in header.column
                                ? header.column.getIsSorted() === 'asc'
                                    ? 'ascending'
                                    : header.column.getIsSorted() === 'desc'
                                    ? 'descending'
                                    : 'none'
                                : undefined}
                        >
                            {#if !header.isPlaceholder}
                                {#if 'getCanSort' in header.column && 'getToggleSortingHandler' in header.column && 'getIsSorted' in header.column && header.column.getCanSort()}
                                    <span class="inline-flex items-center gap-1">
                                        {@render renderHeader(header)}
                                        <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        onclick={header.column.getToggleSortingHandler()}
                                        aria-label={`Sort by ${typeof header.column.columnDef.header === 'string' ? header.column.columnDef.header : header.column.id}`}
                                    >
                                        {#if header.column.getIsSorted() === 'asc'}
                                            <ArrowUpIcon />
                                        {:else if header.column.getIsSorted() === 'desc'}
                                            <ArrowDownIcon />
                                        {:else}
                                            <ArrowDownUpIcon />
                                        {/if}
                                        </Button>
                                    </span>
                                {:else}{@render renderHeader(header)}{/if}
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
                            {@render cell(currentCell)}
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
{#if 'getCanPreviousPage' in table && 'getCanNextPage' in table && 'getPageCount' in table && 'previousPage' in table && 'nextPage' in table && 'getRowCount' in table}
    <div
        class="flex flex-wrap items-center justify-between gap-3 text-sm"
    >
        <p>
            {table.getRowCount()} rows · Page {page()} of {Math.max(
                1,
                table.getPageCount(),
            )}
        </p>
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
