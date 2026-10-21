<script module lang="ts">
    export const layout = {
        breadcrumbs: [
            { title: 'Dashboard', href: '/dashboard' },
            { title: 'Administration', href: '/admin' },
            { title: 'Health & Maintenance', href: '/admin/maintenance' },
        ],
    };
</script><script lang="ts">
    import { Form, Link } from '@inertiajs/svelte';
    import { createTable, FlexRender, type ColumnDef } from '@tanstack/svelte-table';
    import { serverPageTableFeatures } from '@/lib/table-features';
    import AppHead from '@/components/AppHead.svelte';
    import FormField from '@/components/shared/FormField.svelte';
    import DataTable from '@/components/shared/DataTable.svelte';
    import { Button, buttonVariants } from '@/components/ui/button';
    import * as Card from '@/components/ui/card';
    import * as Dialog from '@/components/ui/dialog';
    import { Input } from '@/components/ui/input';
    import { Textarea } from '@/components/ui/textarea';

    type Window = { id: number; title: string; type: string; reason: string; public_message: string; scheduled_start_at: string; scheduled_end_at: string; start_local: string; end_local: string; scheduled_display: string; actual_display: string; status: string; deployment_ref?: string; operator_notes?: string; published: boolean; creator?: { name: string }; starter?: { name: string }; completer?: { name: string } };
    let { windows, upcoming, active, activeReason, next, lastCompleted, historyCount, maintenanceState, maintenanceConsistent, maintenanceAcknowledged, lastReconciliation, lastNativeEvent }: { windows: { data: Window[]; links: { url: string | null; label: string; active: boolean }[] }; upcoming: number; active: boolean | null; activeReason: string | null; next: { title: string; scheduled_start_at: string } | null; lastCompleted: string | null; historyCount: number; maintenanceState: string; maintenanceConsistent: boolean; maintenanceAcknowledged: boolean; lastReconciliation: { explanation: string; observed_at: string; operator: string } | null; lastNativeEvent: { command: string; exit_code: number; actual_active: boolean | null; observed_at: string } | null } = $props();
    let createOpen = $state(false);
    let createConfirmOpen = $state(false);
    let editOpen = $state(false);
    let cancelOpen = $state(false);
    let selected = $state<Window | null>(null);

    const features = serverPageTableFeatures();
    const columns: ColumnDef<typeof features, Window>[] = [
        { id: 'title', accessorFn: (row) => `${row.title} ${row.type} ${row.reason} ${row.status}`, header: 'Title / type', filterFn: (row, _id, value: string) => `${row.original.title} ${row.original.type} ${row.original.reason} ${row.original.status}`.toLowerCase().includes(value.toLowerCase()) },
        { accessorKey: 'reason', header: 'Reason' },
        { id: 'schedule', accessorKey: 'scheduled_display', header: 'Scheduled window' },
        { accessorKey: 'status', header: 'Status' },
        { id: 'created_by', accessorFn: (row) => row.creator?.name ?? 'CLI / deleted user', header: 'Created by' },
        { id: 'reference', accessorFn: (row) => row.deployment_ref ?? '—', header: 'Reference' },
        { id: 'actions', header: 'Actions', enableSorting: false, enableHiding: false },
    ];
    const table = createTable({ features, columns, get data() { return windows.data; }, getRowId: (row) => String(row.id) });

    function open(row: Window, dialog: 'edit' | 'cancel') {
        selected = row;
        if (dialog === 'edit') editOpen = true;
        else cancelOpen = true;
    }
</script>

<AppHead title="Health & Maintenance" />
<main class="space-y-6 p-4 md:p-6">
    <div class="flex items-center justify-between"><div><h1 class="text-2xl font-semibold">Health & Maintenance</h1><p class="text-sm text-muted-foreground">Maintenance activation remains CLI-controlled.</p></div><Link href="/admin/configuration" class={buttonVariants({ variant: 'outline' })}>Configuration</Link></div>
    <Card.Root><Card.Header><Card.Title>Overview</Card.Title></Card.Header><Card.Content><p>Actual Laravel state: <strong>{active === null ? 'Status unavailable' : active ? 'Maintenance active' : 'Operational'}</strong></p>{#if active}<p>Current reason: {activeReason ?? 'Unknown / untracked maintenance'}</p>{/if}<p>Next scheduled maintenance: {next ? `${next.title} (${next.scheduled_start_at})` : 'None'}</p><p>Last completed: {lastCompleted ?? 'None'}</p><p>Upcoming operations: {upcoming} · History records: {historyCount}</p></Card.Content></Card.Root>
    <Card.Root><Card.Header><Card.Title>Native state reconciliation</Card.Title><Card.Description>Reconciliation records observed state and explanation. It never changes Laravel maintenance mode or invents operation timestamps.</Card.Description></Card.Header><Card.Content class="space-y-3">
        <p>Consistency: <strong>{maintenanceConsistent ? 'Consistent' : maintenanceAcknowledged ? `Inconsistent, reconciled (${maintenanceState})` : `Inconsistent (${maintenanceState})`}</strong></p>
        {#if lastNativeEvent}<p>Last native Artisan command: <code>php artisan {lastNativeEvent.command}</code>, exit {lastNativeEvent.exit_code}, state {lastNativeEvent.actual_active === null ? 'unknown' : lastNativeEvent.actual_active ? 'active' : 'inactive'} at {lastNativeEvent.observed_at}. Operator identity is not recorded by Laravel.</p>{/if}
        {#if lastReconciliation}<p>Last reconciliation: {lastReconciliation.observed_at} · {lastReconciliation.operator}<br />{lastReconciliation.explanation}</p>{/if}
        {#if !maintenanceConsistent && !maintenanceAcknowledged}
            <Form action="/admin/maintenance/reconcile" method="post" class="grid max-w-xl gap-3">
                {#snippet children({ errors })}
                    <FormField id="reconcile_explanation" label="Document why this observed state is accepted" error={errors.explanation}>{#snippet control(field)}<Textarea {...field} name="explanation" required maxlength={4000} />{/snippet}</FormField>
                    <FormField id="reconcile_password" label="Confirm current password" error={errors.current_password}>{#snippet control(field)}<Input {...field} name="current_password" type="password" autocomplete="current-password" required />{/snippet}</FormField>
                    <Button type="submit">Record reconciliation</Button>
                {/snippet}
            </Form>
        {/if}
    </Card.Content></Card.Root>

    <section class="flex flex-wrap items-center justify-between gap-3">
        <div><h2 class="text-xl font-semibold">Maintenance schedules</h2><p class="text-sm text-muted-foreground">Times use configured application timezone; application stores UTC.</p></div>
        <Dialog.Root bind:open={createOpen}>
            <Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Schedule maintenance</Dialog.Trigger>
            <Dialog.Content class="max-h-[90vh] overflow-hidden sm:max-w-2xl">
                <Dialog.Header><Dialog.Title>Schedule maintenance</Dialog.Title><Dialog.Description>Set internal details, public announcement, and schedule. Confirm with your current password.</Dialog.Description></Dialog.Header>
                <div class="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4">
                <Form id="maintenance-create-form" action="/admin/maintenance" method="post" resetOnSuccess onSuccess={() => { createOpen = false; createConfirmOpen = false; }}>
                    {#snippet children({ errors, processing })}
                        <div class="grid gap-4 md:grid-cols-2">
                        <FormField id="title" label="Title" error={errors.title}>{#snippet control(field)}<Input {...field} name="title" required maxlength={160} />{/snippet}</FormField>
                        <FormField id="type" label="Type" error={errors.type}>{#snippet control(field)}<select {...field} class="h-10 rounded-md border bg-background px-3" name="type"><option value="infrastructure">Infrastructure</option><option value="deployment">Deployment</option><option value="security">Security</option><option value="database">Database</option><option value="other">Other</option></select>{/snippet}</FormField>
                        <FormField id="reason" label="Internal reason" error={errors.reason}>{#snippet control(field)}<Textarea {...field} name="reason" required maxlength={2000} />{/snippet}</FormField>
                        <FormField id="public_message" label="Public announcement" error={errors.public_message}>{#snippet control(field)}<Textarea {...field} name="public_message" required maxlength={2000} />{/snippet}</FormField>
                        <FormField id="scheduled_start_at" label="Scheduled start" error={errors.scheduled_start_at}>{#snippet control(field)}<Input {...field} type="datetime-local" name="scheduled_start_at" required />{/snippet}</FormField>
                        <FormField id="scheduled_end_at" label="Estimated completion" error={errors.scheduled_end_at}>{#snippet control(field)}<Input {...field} type="datetime-local" name="scheduled_end_at" required />{/snippet}</FormField>
                        <FormField id="deployment_ref" label="Deployment reference" error={errors.deployment_ref}>{#snippet control(field)}<Input {...field} name="deployment_ref" maxlength={160} />{/snippet}</FormField>
                        <FormField id="operator_notes" label="Operator notes" error={errors.operator_notes}>{#snippet control(field)}<Textarea {...field} name="operator_notes" maxlength={4000} />{/snippet}</FormField>
                        <label class="flex items-center gap-2 self-center"><input type="checkbox" name="published" value="1" checked /> Publish announcement</label>
                        </div>
                        <Dialog.Root bind:open={createConfirmOpen}>
                            <Dialog.Content>
                                <Dialog.Header><Dialog.Title>Confirm schedule</Dialog.Title><Dialog.Description>Enter your current password to create this maintenance schedule.</Dialog.Description></Dialog.Header>
                                <FormField id="create_password" label="Confirm current password" error={errors.current_password}>{#snippet control(field)}<Input {...field} form="maintenance-create-form" name="current_password" type="password" autocomplete="current-password" required />{/snippet}</FormField>
                                <Dialog.Footer><Button type="button" variant="outline" onclick={() => (createConfirmOpen = false)}>Back</Button><Button type="submit" form="maintenance-create-form" disabled={processing}>Confirm schedule</Button></Dialog.Footer>
                            </Dialog.Content>
                        </Dialog.Root>
                    {/snippet}
                </Form>
                </div>
                <Dialog.Footer><Dialog.Close class={buttonVariants({ variant: 'outline' })}>Close</Dialog.Close><Button type="button" onclick={() => (createConfirmOpen = true)}>Schedule</Button></Dialog.Footer>
            </Dialog.Content>
        </Dialog.Root>
    </section>

    <Card.Root><Card.Header><Card.Title>Maintenance history</Card.Title></Card.Header><Card.Content class="space-y-4">
        <DataTable {table} emptyMessage="No maintenance windows found." filterColumn="title" filterLabel="Search schedules" filterPlaceholder="Title, type, reason, or status" cellClass={(id) => id === 'title' ? 'font-medium' : id === 'reason' ? 'max-w-64 truncate' : ''} cellTitle={(cell) => cell.column.id === 'reason' ? String(cell.getValue()) : undefined}>
            {#snippet header(header)}<FlexRender {header} />{/snippet}
            {#snippet cell(cell)}
                {@const row = cell.row.original}
                {#if cell.column.id === 'title'}{row.title}<br /><span class="text-muted-foreground">{row.type}</span>
                {:else if cell.column.id === 'schedule'}{row.scheduled_display}<br /><span class="text-muted-foreground">Actual: {row.actual_display}</span>
                {:else if cell.column.id === 'created_by'}{row.creator?.name ?? 'CLI / deleted user'}<br /><span class="text-muted-foreground">Started: {row.starter?.name ?? '—'} · Completed: {row.completer?.name ?? '—'}</span>
                {:else if cell.column.id === 'actions'}
                    {#if row.status === 'scheduled'}<div class="flex gap-2"><Button variant="outline" size="sm" onclick={() => open(row, 'edit')}>Edit</Button><Button variant="destructive" size="sm" onclick={() => open(row, 'cancel')}>Cancel</Button></div>{:else}—{/if}
                {:else}{cell.getValue()}{/if}
            {/snippet}
        </DataTable>
        <nav aria-label="Maintenance history pages" class="flex gap-2">{#each windows.links as link}{#if link.url}<Link href={link.url} class="rounded border px-2 py-1" aria-current={link.active ? 'page' : undefined}>{link.label.replace(/&laquo;|&raquo;/g, '') || '…'}</Link>{:else}<span class="rounded border px-2 py-1 text-muted-foreground" aria-disabled="true">{link.label.replace(/&laquo;|&raquo;/g, '') || '…'}</span>{/if}{/each}</nav>
    </Card.Content></Card.Root>

    <Dialog.Root bind:open={editOpen}>
        <Dialog.Content class="max-h-[90vh] overflow-hidden sm:max-w-2xl">
            {#if selected}
                {@const selectedWindow = selected}
                <Dialog.Header><Dialog.Title>Edit {selectedWindow.title}</Dialog.Title><Dialog.Description>Update this scheduled window. Confirm with your current password.</Dialog.Description></Dialog.Header>
                <div class="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4">
                <Form id="maintenance-edit-form" action={`/admin/maintenance/${selectedWindow.id}`} method="put" onSuccess={() => (editOpen = false)}>
                    {#snippet children({ errors })}
                        <div class="grid gap-3">
                        <FormField id="edit-title" label="Title" error={errors.title}>{#snippet control(field)}<Input {...field} name="title" value={selectedWindow.title} required />{/snippet}</FormField>
                        <FormField id="edit-type" label="Type" error={errors.type}>{#snippet control(field)}<select {...field} class="h-10 rounded-md border bg-background px-3" name="type" value={selectedWindow.type}><option value="infrastructure">Infrastructure</option><option value="deployment">Deployment</option><option value="security">Security</option><option value="database">Database</option><option value="other">Other</option></select>{/snippet}</FormField>
                        <FormField id="edit-reason" label="Internal reason" error={errors.reason}>{#snippet control(field)}<Textarea {...field} name="reason" value={selectedWindow.reason} required />{/snippet}</FormField>
                        <FormField id="edit-message" label="Public announcement" error={errors.public_message}>{#snippet control(field)}<Textarea {...field} name="public_message" value={selectedWindow.public_message} required />{/snippet}</FormField>
                        <FormField id="edit-start" label="Scheduled start" error={errors.scheduled_start_at}>{#snippet control(field)}<Input {...field} type="datetime-local" name="scheduled_start_at" value={selectedWindow.start_local} required />{/snippet}</FormField>
                        <FormField id="edit-end" label="Estimated completion" error={errors.scheduled_end_at}>{#snippet control(field)}<Input {...field} type="datetime-local" name="scheduled_end_at" value={selectedWindow.end_local} required />{/snippet}</FormField>
                        <FormField id="edit-reference" label="Deployment reference" error={errors.deployment_ref}>{#snippet control(field)}<Input {...field} name="deployment_ref" value={selectedWindow.deployment_ref ?? ''} />{/snippet}</FormField>
                        <FormField id="edit-notes" label="Operator notes" error={errors.operator_notes}>{#snippet control(field)}<Textarea {...field} name="operator_notes" value={selectedWindow.operator_notes ?? ''} />{/snippet}</FormField>
                        <label class="flex items-center gap-2"><input type="checkbox" name="published" value="1" checked={selectedWindow.published} /> Publish announcement</label>
                        <FormField id="edit-password" label="Confirm current password" error={errors.current_password}>{#snippet control(field)}<Input {...field} name="current_password" type="password" autocomplete="current-password" required />{/snippet}</FormField>
                        </div>
                    {/snippet}
                </Form>
                </div>
                <Dialog.Footer><Dialog.Close class={buttonVariants({ variant: 'outline' })}>Close</Dialog.Close><Button type="submit" form="maintenance-edit-form">Save changes</Button></Dialog.Footer>
            {/if}
        </Dialog.Content>
    </Dialog.Root>

    <Dialog.Root bind:open={cancelOpen}>
        <Dialog.Content>
            {#if selected}
                <Dialog.Header><Dialog.Title>Cancel {selected.title}?</Dialog.Title><Dialog.Description>This scheduled window and its public announcement will be cancelled.</Dialog.Description></Dialog.Header>
                <Form action={`/admin/maintenance/${selected.id}`} method="delete" onSuccess={() => (cancelOpen = false)} class="grid gap-3">
                    {#snippet children({ errors, processing })}
                        <FormField id="cancel-password" label="Confirm current password" error={errors.current_password}>{#snippet control(field)}<Input {...field} name="current_password" type="password" autocomplete="current-password" required />{/snippet}</FormField>
                        <Dialog.Footer><Dialog.Close>{#snippet child({ props })}<Button {...props} variant="outline">Keep schedule</Button>{/snippet}</Dialog.Close><Button type="submit" variant="destructive" disabled={processing}>Cancel schedule</Button></Dialog.Footer>
                    {/snippet}
                </Form>
            {/if}
        </Dialog.Content>
    </Dialog.Root>
</main>
