<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "Activity Logs", href: "/admin/activity-logs" }] };
</script>

<script lang="ts">
    import { page, router } from '@inertiajs/svelte';
    import { columnVisibilityFeature, createTable, tableFeatures, type ColumnDef } from '@tanstack/svelte-table';
    import AppHead from '@/components/AppHead.svelte';
    import { Button } from '@/components/ui/button';
    import DataTable from '@/components/shared/DataTable.svelte';
    import FormField from '@/components/shared/FormField.svelte';
    import PageHeader from '@/components/shared/PageHeader.svelte';
    import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
    import { Label } from '@/components/ui/label';
    import * as Select from '@/components/ui/select';
    import * as ScrollArea from '@/components/ui/scroll-area';
    import { index, exportMethod as exportLogs } from '@/routes/admin/activity-logs';
    import { Spinner } from '@/components/ui/spinner';

    type Activity = {
        id: number; timestamp: string; actor: { id: number; name: string } | null;
        event: string; category: string; subject: string | null; subject_id: number | null;
        ip: string | null; risk_level: string | null; risk_score: number | null; risk_signals: string[];
        old: Record<string, unknown>; new: Record<string, unknown>;
    };
    type ActivityFieldChange = { field: string; before: string; after: string };
    let { activities, filters, canExport }: {
        activities?: { data: Activity[]; current_page: number; last_page: number; per_page: number; total: number };
        filters: Record<string, string>; canExport: boolean;
    } = $props();
    const query = $derived(new URLSearchParams(Object.entries(filters).filter(([key, value]) => key !== 'page' && value)).toString());
    let loading = $state(false);
    let category = $state('all');
    let subject = $state('all');
    let riskLevel = $state('all');
    $effect(() => {
        category = filters.category || 'all';
        subject = filters.subject || 'all';
        riskLevel = filters.risk_level || 'all';
    });
    let selected = $state<Activity | null>(null);
    let detailOpen = $state(false);
    const features = tableFeatures({ columnVisibilityFeature });
    const columns: ColumnDef<typeof features, Activity>[] = [
        { accessorKey: 'timestamp', header: 'Timestamp' },
        { id: 'actor', accessorFn: (row) => row.actor?.name ?? 'System / unknown', header: 'Actor' },
        { accessorKey: 'event', header: 'Action/Event' },
        { id: 'target', accessorFn: (row) => row.subject ? `${row.subject} #${row.subject_id}` : '—', header: 'Target Entity' },
        { accessorKey: 'category', header: 'Category' },
        { id: 'details', header: 'Actions', enableHiding: false },
    ];
    const table = createTable({
        features,
        columns,
        get data() { return activities?.data ?? []; },
    });
    const changeColumns: ColumnDef<typeof features, ActivityFieldChange>[] = [
        { accessorKey: 'field', header: 'Field' },
        { accessorKey: 'before', header: 'Before' },
        { accessorKey: 'after', header: 'After' },
    ];
    const changeTable = createTable({
        features,
        columns: changeColumns,
        get data() {
            const activity = selected;
            return activity
                ? [...new Set([...Object.keys(activity.old), ...Object.keys(activity.new)])].map((field) => ({
                    field,
                    before: Object.hasOwn(activity.old, field) ? JSON.stringify(activity.old[field]) : '—',
                    after: Object.hasOwn(activity.new, field) ? JSON.stringify(activity.new[field]) : '—',
                }))
                : [];
        },
        getRowId: (change) => change.field,
    });
    function showDetails(activity: Activity) {
        selected = activity;
        detailOpen = true;
    }
    function visit(changes: Record<string, string | number>) {
        router.get(index().url, { ...filters, ...changes }, { replace: true, preserveState: true, preserveScroll: true });
    }
    function resetFilters() {
        category = subject = riskLevel = 'all';
        router.get(index().url, { per_page: filters.per_page ?? '25' }, { replace: true, preserveState: true, preserveScroll: true });
    }
</script>

<AppHead title="Activity Logs" />
<div class="space-y-5 p-4">
    <PageHeader title="Activity Logs">
        {#snippet actions()}
        {#if canExport}<Button variant="outline" href={`${exportLogs().url}${query ? `?${query}` : ''}`}>Export CSV</Button>{/if}
        {/snippet}
    </PageHeader>
    {#if loading}<Spinner aria-label="Loading activity" />{/if}
    {#if Object.keys(page.props.errors ?? {}).length}<p role="alert" class="text-destructive">Invalid filters. Check the date range and filter values.</p>{/if}
    {#if activities}
    <DataTable {table} headClass={(id) => id === 'details' ? 'text-right' : ''} emptyMessage="No activity found." activeFilterCount={['from', 'to', 'actor', 'event', 'category', 'risk_level', 'subject', 'subject_id'].filter((key) => !!filters[key] && filters[key] !== 'all').length} server={{ currentPage: activities.current_page, lastPage: activities.last_page, perPage: activities.per_page, total: activities.total, search: filters.search ?? '', sort: filters.sort ?? '', direction: 'asc', sortableColumns: [], onSearch: () => {}, onPageChange: (page) => visit({ page }), onPerPageChange: (per_page) => visit({ per_page, page: 1 }), onSort: () => {} }}>
        {#snippet filterControls()}
            <form action={index().url} method="get" class="grid gap-3" role="search" onsubmit={() => (loading = true)}>
                <input type="hidden" name="per_page" value={filters.per_page ?? '25'} />
                <div class="grid gap-3">
                <div class="grid gap-1"><FormField id="audit-from" name="from" label="From" type="date" value={filters.from ?? ''} />{#if filters.from}<span class="text-xs text-muted-foreground">Active filter</span>{/if}</div>
                <div class="grid gap-1"><FormField id="audit-to" name="to" label="To" type="date" value={filters.to ?? ''} />{#if filters.to}<span class="text-xs text-muted-foreground">Active filter</span>{/if}</div>
                <div class="grid gap-1"><FormField id="audit-actor" name="actor" label="Actor ID" type="number" min="1" value={filters.actor ?? ''} />{#if filters.actor}<span class="text-xs text-muted-foreground">Active filter</span>{/if}</div>
                <div class="grid gap-1"><FormField id="audit-event" name="event" label="Event" value={filters.event ?? ''} />{#if filters.event}<span class="text-xs text-muted-foreground">Active filter</span>{/if}</div>
                <div class="grid gap-1"><div class="flex items-center justify-between"><Label for="audit-category">Category</Label>{#if filters.category && filters.category !== 'all'}<span class="text-xs text-muted-foreground">Active</span>{/if}</div><input type="hidden" name="category" value={category === 'all' ? '' : category} /><Select.Root type="single" bind:value={category}><Select.Trigger id="audit-category" class="w-full"><Select.Value /></Select.Trigger><Select.Content><Select.Group><Select.Item value="all">All</Select.Item><Select.Item value="users">users</Select.Item><Select.Item value="security">security</Select.Item><Select.Item value="authorization">authorization</Select.Item><Select.Item value="system">system</Select.Item><Select.Item value="finance">finance</Select.Item></Select.Group></Select.Content></Select.Root></div>
                <div class="grid gap-1"><div class="flex items-center justify-between"><Label for="audit-risk-level">Security severity</Label>{#if filters.risk_level && filters.risk_level !== 'all'}<span class="text-xs text-muted-foreground">Active</span>{/if}</div><input type="hidden" name="risk_level" value={riskLevel === 'all' ? '' : riskLevel} /><Select.Root type="single" bind:value={riskLevel}><Select.Trigger id="audit-risk-level" class="w-full"><Select.Value /></Select.Trigger><Select.Content><Select.Group><Select.Item value="all">All severities</Select.Item><Select.Item value="medium">Medium</Select.Item><Select.Item value="high">High</Select.Item></Select.Group></Select.Content></Select.Root></div>
                <div class="grid gap-1"><div class="flex items-center justify-between"><Label for="audit-subject">Target type</Label>{#if filters.subject && filters.subject !== 'all'}<span class="text-xs text-muted-foreground">Active</span>{/if}</div><input type="hidden" name="subject" value={subject === 'all' ? '' : subject} /><Select.Root type="single" bind:value={subject}><Select.Trigger id="audit-subject" class="w-full"><Select.Value /></Select.Trigger><Select.Content><Select.Group><Select.Item value="all">All</Select.Item><Select.Item value="user">user</Select.Item><Select.Item value="group">group</Select.Item><Select.Item value="permission">permission</Select.Item><Select.Item value="finance">finance</Select.Item></Select.Group></Select.Content></Select.Root></div>
                <div class="grid gap-1"><FormField id="audit-subject-id" name="subject_id" label="Target ID" type="number" min="1" value={filters.subject_id ?? ''} />{#if filters.subject_id}<span class="text-xs text-muted-foreground">Active filter</span>{/if}</div>
                </div>
                <div class="flex gap-2"><Button type="submit" disabled={loading}>Apply filters</Button><Button type="button" variant="outline" onclick={resetFilters}>Reset</Button></div>
            </form>
        {/snippet}
        {#snippet cell(cell)}
            {#if cell.column.id === 'details'}<div class="flex justify-end"><Button variant="outline" size="sm" onclick={() => showDetails(cell.row.original)}>Details</Button></div>
            {:else if cell.column.id === 'timestamp'}{new Date(cell.row.original.timestamp).toLocaleString()}
            {:else}{cell.getValue()}{/if}
        {/snippet}
    </DataTable>
    <Dialog bind:open={detailOpen}><DialogContent class="max-h-[85vh] overflow-hidden sm:max-w-3xl">
        <ScrollArea.Root viewportClass="max-h-[calc(85vh-2rem)]">
        {#if selected}
            <div class="space-y-4 pr-2">
            <DialogTitle>Activity #{selected.id}</DialogTitle><DialogDescription>{selected.event} · {new Date(selected.timestamp).toLocaleString()}</DialogDescription>
            <dl class="grid grid-cols-2 gap-2 text-sm"><dt>Actor</dt><dd>{selected.actor?.name ?? 'System / unknown'}</dd><dt>Target</dt><dd>{selected.subject ? `${selected.subject} #${selected.subject_id}` : '—'}</dd><dt>Category</dt><dd>{selected.category}</dd><dt>IP</dt><dd>{selected.ip ?? '—'}</dd>{#if selected.risk_level}<dt>Risk</dt><dd>{selected.risk_level} · {selected.risk_score ?? 'score unavailable'}</dd><dt>Signals</dt><dd>{selected.risk_signals.join(', ') || '—'}</dd>{/if}</dl>
            <DataTable table={changeTable} emptyMessage="No field changes." />
            </div>
        {/if}
        </ScrollArea.Root>
    </DialogContent></Dialog>
    {:else}
    <div class="flex min-h-56 items-center justify-center">
        <Spinner aria-label="Loading activity logs" class="size-7" />
    </div>
    {/if}
</div>
