<script lang="ts" generics="TFeatures extends TableFeatures, TData extends RowData">
    import type { Cell, Header, RowData, SvelteTable, TableFeatures } from '@tanstack/svelte-table';
    import type { Snippet } from 'svelte';
    import * as Table from '@/components/ui/table';
    import { Card } from '@/components/ui/card';
    import Input from '../input/input.svelte';

    let { table, emptyMessage, header: renderHeader, cell, headClass, cellClass, cellTitle }: {
        table: SvelteTable<TFeatures, TData>;
        emptyMessage: string;
        header: Snippet<[Header<TFeatures, TData>]>;
        cell: Snippet<[Cell<TFeatures, TData>]>;
        headClass?: (columnId: string) => string;
        cellClass?: (columnId: string) => string;
        cellTitle?: (cell: Cell<TFeatures, TData>) => string | undefined;
    } = $props();
</script>

<Card>

    <form>
        <div class="grid gap-1">
            <Input></Input>
        </div>
    </form>
    <Table.Root>
        <Table.Header>
            {#each table.getHeaderGroups() as group (group.id)}
                <Table.Row>
                    {#each group.headers as header (header.id)}
                        <Table.Head class={headClass?.(header.column.id)}>
                            {#if !header.isPlaceholder}{@render renderHeader(header)}{/if}
                        </Table.Head>
                    {/each}
                </Table.Row>
            {/each}
        </Table.Header>
        <Table.Body>
            {#each table.getRowModel().rows as row (row.id)}
                <Table.Row>
                    {#each 'getVisibleCells' in row ? row.getVisibleCells() : row.getAllCells() as currentCell (currentCell.id)}
                        <Table.Cell class={cellClass?.(currentCell.column.id)} title={cellTitle?.(currentCell)}>
                            {@render cell(currentCell)}
                        </Table.Cell>
                    {/each}
                </Table.Row>
            {:else}
                <Table.Row><Table.Cell colspan={'getVisibleLeafColumns' in table ? table.getVisibleLeafColumns().length : table.getAllLeafColumns().length} class="py-8 text-center text-muted-foreground">{emptyMessage}</Table.Cell></Table.Row>
            {/each}
        </Table.Body>
    </Table.Root>
</Card>
