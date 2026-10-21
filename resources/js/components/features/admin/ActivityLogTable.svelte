<script module lang="ts">
    export type Activity = {
        id: number;
        timestamp: string;
        actor: { id: number; name: string } | null;
        event: string;
        category: string;
        subject: string | null;
        subject_id: number | null;
        ip: string | null;
        risk_level: string | null;
        risk_score: number | null;
        risk_signals: string[];
        old: Record<string, unknown>;
        new: Record<string, unknown>;
    };

    export type ActivityPage = {
        data: Activity[];
        prev_page_url: string | null;
        next_page_url: string | null;
        total: number;
    };
</script>

<script lang="ts">
    import { Link } from '@inertiajs/svelte';
    import { columnVisibilityFeature, createTable, FlexRender, tableFeatures, type ColumnDef } from '@tanstack/svelte-table';
    import DataTable from '@/components/shared/DataTable.svelte';
    import { Button } from '@/components/ui/button';
    import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
    import * as ScrollArea from '@/components/ui/scroll-area';
    import * as Table from '@/components/ui/table';

    let { activities, loading = false, error }: { activities: ActivityPage; loading?: boolean; error?: string } = $props();
    let selected = $state<Activity | null>(null);
    let detailOpen = $state(false);
    const features = tableFeatures({ columnVisibilityFeature });
    const columns: ColumnDef<typeof features, Activity>[] = [
        { accessorKey: 'timestamp', header: 'Timestamp' },
        { id: 'actor', accessorFn: (row) => row.actor?.name ?? 'System / unknown', header: 'Actor' },
        { accessorKey: 'event', header: 'Action/Event' },
        { id: 'target', accessorFn: (row) => row.subject ? `${row.subject} #${row.subject_id}` : '—', header: 'Target Entity' },
        { accessorKey: 'category', header: 'Category' },
        { id: 'details', header: 'Details', enableHiding: false },
    ];
    const table = createTable({ features, columns, get data() { return activities.data; }, getRowId: (activity) => String(activity.id) });
</script>

<div class="rounded-lg border">
    <DataTable {table} emptyMessage="No activity found." {loading} {error}>
        {#snippet header(header)}<FlexRender {header} />{/snippet}
        {#snippet cell(cell)}
            {#if cell.column.id === 'details'}
                <Button variant="outline" size="sm" onclick={() => { selected = cell.row.original; detailOpen = true; }}>View</Button>
            {:else if cell.column.id === 'timestamp'}{new Date(cell.row.original.timestamp).toLocaleString()}
            {:else}{cell.getValue()}{/if}
        {/snippet}
    </DataTable>
</div>

<Dialog bind:open={detailOpen}>
    <DialogContent class="max-h-[85vh] overflow-hidden">
        <ScrollArea.Root viewportClass="max-h-[calc(85vh-2rem)]">
            {#if selected}
                <DialogTitle>Activity #{selected.id}</DialogTitle>
                <DialogDescription>{selected.event} · {new Date(selected.timestamp).toLocaleString()}</DialogDescription>
                <dl class="grid grid-cols-2 gap-2 text-sm">
                    <dt>Actor</dt><dd>{selected.actor?.name ?? 'System / unknown'}</dd>
                    <dt>Target</dt><dd>{selected.subject ? `${selected.subject} #${selected.subject_id}` : '—'}</dd>
                    <dt>Category</dt><dd>{selected.category}</dd>
                    <dt>IP</dt><dd>{selected.ip ?? '—'}</dd>
                    {#if selected.risk_level}
                        <dt>Risk</dt><dd>{selected.risk_level} · {selected.risk_score ?? 'score unavailable'}</dd>
                        <dt>Signals</dt><dd>{selected.risk_signals.join(', ') || '—'}</dd>
                    {/if}
                </dl>
                <Table.Root>
                    <Table.Header><Table.Row><Table.Head>Field</Table.Head><Table.Head>Before</Table.Head><Table.Head>After</Table.Head></Table.Row></Table.Header>
                    <Table.Body>
                        {#each [...new Set([...Object.keys(selected.old), ...Object.keys(selected.new)])] as key}
                            <Table.Row><Table.Cell>{key}</Table.Cell><Table.Cell>{JSON.stringify(selected.old[key] ?? '—')}</Table.Cell><Table.Cell>{JSON.stringify(selected.new[key] ?? '—')}</Table.Cell></Table.Row>
                        {/each}
                    </Table.Body>
                </Table.Root>
            {/if}
        </ScrollArea.Root>
    </DialogContent>
</Dialog>

<nav aria-label="Activity log pages" class="flex items-center justify-between gap-3 text-sm">
    <span>{activities.total} records</span>
    <div class="flex gap-3">
        {#if activities.prev_page_url}<Link href={activities.prev_page_url} class="underline">Previous</Link>{/if}
        {#if activities.next_page_url}<Link href={activities.next_page_url} class="underline">Next</Link>{/if}
    </div>
</nav>
