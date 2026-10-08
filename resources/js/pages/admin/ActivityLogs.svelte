<script lang="ts">
    import { Link, page } from '@inertiajs/svelte';
    import { createTable, FlexRender, tableFeatures, type ColumnDef } from '@tanstack/svelte-table';
    import AppHead from '@/components/AppHead.svelte';
    import { Button } from '@/components/ui/button';
    import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import * as Table from '@/components/ui/table';
    import { index, exportMethod as exportLogs } from '@/routes/admin/activity-logs';

    type Activity = {
        id: number; timestamp: string; actor: { id: number; name: string } | null;
        event: string; category: string; subject: string | null; subject_id: number | null;
        ip: string | null; old: Record<string, unknown>; new: Record<string, unknown>;
    };
    let { activities, filters, canExport }: {
        activities: { data: Activity[]; prev_page_url: string | null; next_page_url: string | null; total: number };
        filters: Record<string, string>; canExport: boolean;
    } = $props();
    const query = $derived(new URLSearchParams(Object.entries(filters).filter(([key, value]) => key !== 'page' && value)).toString());
    let loading = $state(false);
    let selected = $state<Activity | null>(null);
    let detailOpen = $state(false);
    const features = tableFeatures({});
    const columns: ColumnDef<typeof features, Activity>[] = [
        { accessorKey: 'timestamp', header: 'Timestamp' },
        { id: 'actor', accessorFn: (row) => row.actor?.name ?? 'System / unknown', header: 'Actor' },
        { accessorKey: 'event', header: 'Action/Event' },
        { id: 'target', accessorFn: (row) => row.subject ? `${row.subject} #${row.subject_id}` : '—', header: 'Target Entity' },
        { accessorKey: 'category', header: 'Category' },
        { id: 'details', header: 'Details' },
    ];
    const table = createTable({
        features,
        columns,
        get data() { return activities.data; },
    });
    function showDetails(activity: Activity) {
        selected = activity;
        detailOpen = true;
    }
</script>

<AppHead title="Activity Logs" />
<div class="space-y-5 p-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-semibold">Activity Logs</h1>
        {#if canExport}<a class="rounded-md border px-3 py-2 text-sm" href={`${exportLogs().url}${query ? `?${query}` : ''}`}>Export CSV</a>{/if}
    </div>
    <form action={index().url} method="get" class="grid gap-3 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-4" role="search" onsubmit={() => (loading = true)}>
        <div class="grid gap-1"><Label for="audit-from">From</Label><Input id="audit-from" name="from" type="date" value={filters.from ?? ''} /></div>
        <div class="grid gap-1"><Label for="audit-to">To</Label><Input id="audit-to" name="to" type="date" value={filters.to ?? ''} /></div>
        <div class="grid gap-1"><Label for="audit-actor">Actor ID</Label><Input id="audit-actor" name="actor" type="number" min="1" value={filters.actor ?? ''} /></div>
        <div class="grid gap-1"><Label for="audit-event">Event</Label><Input id="audit-event" name="event" value={filters.event ?? ''} /></div>
        <div class="grid gap-1"><Label for="audit-category">Category</Label><select id="audit-category" name="category" class="rounded-md border bg-background p-2"><option value="">All</option>{#each ['users', 'security', 'authorization', 'system'] as category}<option value={category} selected={filters.category === category}>{category}</option>{/each}</select></div>
        <div class="grid gap-1"><Label for="audit-subject">Target type</Label><select id="audit-subject" name="subject" class="rounded-md border bg-background p-2"><option value="">All</option>{#each ['user', 'group', 'permission'] as subject}<option value={subject} selected={filters.subject === subject}>{subject}</option>{/each}</select></div>
        <div class="grid gap-1"><Label for="audit-subject-id">Target ID</Label><Input id="audit-subject-id" name="subject_id" type="number" min="1" value={filters.subject_id ?? ''} /></div>
        <div class="flex items-end gap-2"><Button type="submit" disabled={loading}>Apply filters</Button><Link href={index()} class="text-sm underline">Clear</Link></div>
    </form>
    {#if loading}<p role="status">Loading activity…</p>{/if}
    {#if Object.keys(page.props.errors ?? {}).length}<p role="alert" class="text-destructive">Invalid filters. Check the date range and filter values.</p>{/if}
    <div class="overflow-x-auto rounded-lg border">
        <Table.Root>
            <Table.Header>{#each table.getHeaderGroups() as group (group.id)}<Table.Row>{#each group.headers as header (header.id)}<Table.Head>{#if !header.isPlaceholder}<FlexRender {header} />{/if}</Table.Head>{/each}</Table.Row>{/each}</Table.Header>
            <Table.Body>
                {#each table.getRowModel().rows as row (row.id)}
                    <Table.Row>{#each row.getAllCells() as cell (cell.id)}<Table.Cell>
                        {#if cell.column.id === 'details'}<Button variant="outline" size="sm" onclick={() => showDetails(row.original)}>View</Button>
                        {:else if cell.column.id === 'timestamp'}{new Date(row.original.timestamp).toLocaleString()}
                        {:else}{cell.getValue()}{/if}
                    </Table.Cell>{/each}</Table.Row>
                {:else}<Table.Row><Table.Cell colspan={columns.length} class="text-center">No activity found.</Table.Cell></Table.Row>{/each}
            </Table.Body>
        </Table.Root>
    </div>
    <Dialog bind:open={detailOpen}><DialogContent class="max-h-[85vh] overflow-y-auto">
        {#if selected}
            <DialogTitle>Activity #{selected.id}</DialogTitle><DialogDescription>{selected.event} · {new Date(selected.timestamp).toLocaleString()}</DialogDescription>
            <dl class="grid grid-cols-2 gap-2 text-sm"><dt>Actor</dt><dd>{selected.actor?.name ?? 'System / unknown'}</dd><dt>Target</dt><dd>{selected.subject ? `${selected.subject} #${selected.subject_id}` : '—'}</dd><dt>Category</dt><dd>{selected.category}</dd><dt>IP</dt><dd>{selected.ip ?? '—'}</dd></dl>
            <div class="overflow-x-auto"><Table.Root><Table.Header><Table.Row><Table.Head>Field</Table.Head><Table.Head>Before</Table.Head><Table.Head>After</Table.Head></Table.Row></Table.Header><Table.Body>{#each [...new Set([...Object.keys(selected.old), ...Object.keys(selected.new)])] as key}<Table.Row><Table.Cell>{key}</Table.Cell><Table.Cell>{JSON.stringify(selected.old[key] ?? '—')}</Table.Cell><Table.Cell>{JSON.stringify(selected.new[key] ?? '—')}</Table.Cell></Table.Row>{/each}</Table.Body></Table.Root></div>
        {/if}
    </DialogContent></Dialog>
    <div class="flex items-center justify-between gap-3 text-sm"><span>{activities.total} records</span><div class="flex gap-3">{#if activities.prev_page_url}<Link href={activities.prev_page_url} class="underline">Previous</Link>{/if}{#if activities.next_page_url}<Link href={activities.next_page_url} class="underline">Next</Link>{/if}</div></div>
</div>
