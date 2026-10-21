<script module lang="ts">
    export const layout = {
        breadcrumbs: [
            { title: 'Dashboard', href: '/dashboard' },
            { title: 'Administration', href: '/admin' },
            { title: 'Activity Logs', href: '/admin/activity-logs' },
        ],
    };
</script>

<script lang="ts">
    import { Link, page } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import ActivityLogTable, { type ActivityPage } from '@/components/features/admin/ActivityLogTable.svelte';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import * as Select from '@/components/ui/select';
    import { index, exportMethod as exportLogs } from '@/routes/admin/activity-logs';

    let { activities, filters, canExport }: {
        activities: ActivityPage;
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
</script>

<AppHead title="Activity Logs" />
<div class="space-y-5 p-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-semibold">Activity Logs</h1>
        {#if canExport}<Button variant="outline" href={`${exportLogs().url}${query ? `?${query}` : ''}`}>Export CSV</Button>{/if}
    </div>
    <form action={index().url} method="get" class="grid gap-3 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-4" role="search" onsubmit={() => (loading = true)}>
        <div class="grid gap-1"><Label for="audit-from">From</Label><Input id="audit-from" name="from" type="date" value={filters.from ?? ''} /></div>
        <div class="grid gap-1"><Label for="audit-to">To</Label><Input id="audit-to" name="to" type="date" value={filters.to ?? ''} /></div>
        <div class="grid gap-1"><Label for="audit-actor">Actor ID</Label><Input id="audit-actor" name="actor" type="number" min="1" value={filters.actor ?? ''} /></div>
        <div class="grid gap-1"><Label for="audit-event">Event</Label><Input id="audit-event" name="event" value={filters.event ?? ''} /></div>
        <div class="grid gap-1"><Label for="audit-category">Category</Label><input type="hidden" name="category" value={category === 'all' ? '' : category} /><Select.Root type="single" bind:value={category}><Select.Trigger id="audit-category" class="w-full"><Select.Value /></Select.Trigger><Select.Content><Select.Group><Select.Item value="all">All</Select.Item><Select.Item value="users">users</Select.Item><Select.Item value="security">security</Select.Item><Select.Item value="authorization">authorization</Select.Item><Select.Item value="system">system</Select.Item></Select.Group></Select.Content></Select.Root></div>
        <div class="grid gap-1"><Label for="audit-risk-level">Security severity</Label><input type="hidden" name="risk_level" value={riskLevel === 'all' ? '' : riskLevel} /><Select.Root type="single" bind:value={riskLevel}><Select.Trigger id="audit-risk-level" class="w-full"><Select.Value /></Select.Trigger><Select.Content><Select.Group><Select.Item value="all">All severities</Select.Item><Select.Item value="medium">Medium</Select.Item><Select.Item value="high">High</Select.Item></Select.Group></Select.Content></Select.Root></div>
        <div class="grid gap-1"><Label for="audit-subject">Target type</Label><input type="hidden" name="subject" value={subject === 'all' ? '' : subject} /><Select.Root type="single" bind:value={subject}><Select.Trigger id="audit-subject" class="w-full"><Select.Value /></Select.Trigger><Select.Content><Select.Group><Select.Item value="all">All</Select.Item><Select.Item value="user">user</Select.Item><Select.Item value="group">group</Select.Item><Select.Item value="permission">permission</Select.Item></Select.Group></Select.Content></Select.Root></div>
        <div class="grid gap-1"><Label for="audit-subject-id">Target ID</Label><Input id="audit-subject-id" name="subject_id" type="number" min="1" value={filters.subject_id ?? ''} /></div>
        <div class="flex items-end gap-2"><Button type="submit" disabled={loading}>Apply filters</Button><Link href={index()} class="text-sm underline">Clear</Link></div>
    </form>
    <ActivityLogTable {activities} {loading} error={Object.keys(page.props.errors ?? {}).length ? 'Invalid filters. Check the date range and filter values.' : undefined} />
</div>
