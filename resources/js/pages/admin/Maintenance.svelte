<script lang="ts">
    import { Form, Link } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import { Button } from '@/components/ui/button';
    import * as Card from '@/components/ui/card';
    import * as Field from '@/components/ui/field';
    import { Input } from '@/components/ui/input';
    import { Textarea } from '@/components/ui/textarea';

    type Window = { id: number; title: string; type: string; reason: string; public_message: string; scheduled_start_at: string; scheduled_end_at: string; start_local: string; end_local: string; scheduled_display: string; actual_display: string; status: string; deployment_ref?: string; operator_notes?: string; published: boolean; creator?: { name: string }; starter?: { name: string }; completer?: { name: string } };
    let { windows, upcoming, active, activeReason, next, lastCompleted, historyCount, maintenanceState, maintenanceConsistent, maintenanceAcknowledged, lastReconciliation, lastNativeEvent }: { windows: { data: Window[]; links: { url: string | null; label: string; active: boolean }[] }; upcoming: number; active: boolean | null; activeReason: string | null; next: { title: string; scheduled_start_at: string } | null; lastCompleted: string | null; historyCount: number; maintenanceState: string; maintenanceConsistent: boolean; maintenanceAcknowledged: boolean; lastReconciliation: { explanation: string; observed_at: string; operator: string } | null; lastNativeEvent: { command: string; exit_code: number; actual_active: boolean | null; observed_at: string } | null } = $props();
</script>

<AppHead title="Health & Maintenance" />
<main class="space-y-6 p-4 md:p-6">
    <div class="flex items-center justify-between"><div><h1 class="text-2xl font-semibold">Health & Maintenance</h1><p class="text-sm text-muted-foreground">Maintenance activation remains CLI-controlled.</p></div><Link href="/admin/configuration"><Button variant="outline">Configuration</Button></Link></div>
    <Card.Root><Card.Header><Card.Title>Overview</Card.Title></Card.Header><Card.Content><p>Actual Laravel state: <strong>{active === null ? 'Status unavailable' : active ? 'Maintenance active' : 'Operational'}</strong></p>{#if active}<p>Current reason: {activeReason ?? 'Unknown / untracked maintenance'}</p>{/if}<p>Next scheduled maintenance: {next ? `${next.title} (${next.scheduled_start_at})` : 'None'}</p><p>Last completed: {lastCompleted ?? 'None'}</p><p>Upcoming operations: {upcoming} · History records: {historyCount}</p></Card.Content></Card.Root>
    <Card.Root><Card.Header><Card.Title>Native state reconciliation</Card.Title><Card.Description>Reconciliation records observed state and explanation. It never changes Laravel maintenance mode or invents operation timestamps.</Card.Description></Card.Header><Card.Content class="space-y-3">
        <p>Consistency: <strong>{maintenanceConsistent ? 'Consistent' : maintenanceAcknowledged ? `Inconsistent, reconciled (${maintenanceState})` : `Inconsistent (${maintenanceState})`}</strong></p>
        {#if lastNativeEvent}<p>Last native Artisan command: <code>php artisan {lastNativeEvent.command}</code>, exit {lastNativeEvent.exit_code}, state {lastNativeEvent.actual_active === null ? 'unknown' : lastNativeEvent.actual_active ? 'active' : 'inactive'} at {lastNativeEvent.observed_at}. Operator identity is not recorded by Laravel.</p>{/if}
        {#if lastReconciliation}<p>Last reconciliation: {lastReconciliation.observed_at} · {lastReconciliation.operator}<br />{lastReconciliation.explanation}</p>{/if}
        {#if !maintenanceConsistent && !maintenanceAcknowledged}
            <Form action="/admin/maintenance/reconcile" method="post" class="grid max-w-xl gap-3">
                <Field.Field><Field.Label for="reconcile_explanation">Document why this observed state is accepted</Field.Label><Textarea id="reconcile_explanation" name="explanation" required maxlength="4000" /></Field.Field>
                <Field.Field><Field.Label for="reconcile_password">Confirm current password</Field.Label><Input id="reconcile_password" name="current_password" type="password" autocomplete="current-password" required /></Field.Field>
                <Button type="submit">Record reconciliation</Button>
            </Form>
        {/if}
    </Card.Content></Card.Root>
    <Card.Root><Card.Header><Card.Title>Schedule maintenance</Card.Title><Card.Description>Times use configured application timezone; application stores UTC.</Card.Description></Card.Header><Card.Content>
        <Form action="/admin/maintenance" method="post" class="grid gap-4 md:grid-cols-2">
            <Field.Field><Field.Label for="title">Title</Field.Label><Input id="title" name="title" required maxlength="160" /></Field.Field>
            <Field.Field><Field.Label for="type">Type</Field.Label><select class="h-10 rounded-md border bg-background px-3" id="type" name="type"><option value="infrastructure">Infrastructure</option><option value="deployment">Deployment</option><option value="security">Security</option><option value="database">Database</option><option value="other">Other</option></select></Field.Field>
            <Field.Field><Field.Label for="reason">Internal reason</Field.Label><Textarea id="reason" name="reason" required maxlength="2000" /></Field.Field>
            <Field.Field><Field.Label for="public_message">Public announcement</Field.Label><Textarea id="public_message" name="public_message" required maxlength="2000" /></Field.Field>
            <Field.Field><Field.Label for="scheduled_start_at">Scheduled start</Field.Label><Input id="scheduled_start_at" type="datetime-local" name="scheduled_start_at" required /></Field.Field>
            <Field.Field><Field.Label for="scheduled_end_at">Estimated completion</Field.Label><Input id="scheduled_end_at" type="datetime-local" name="scheduled_end_at" required /></Field.Field>
            <Field.Field><Field.Label for="deployment_ref">Deployment reference</Field.Label><Input id="deployment_ref" name="deployment_ref" maxlength="160" /></Field.Field>
            <Field.Field><Field.Label for="operator_notes">Operator notes</Field.Label><Textarea id="operator_notes" name="operator_notes" maxlength="4000" /></Field.Field>
            <Field.Field><Field.Label for="current_password">Confirm current password</Field.Label><Input id="current_password" name="current_password" type="password" autocomplete="current-password" required /></Field.Field>
            <label class="flex items-center gap-2"><input type="checkbox" name="published" value="1" checked /> Publish announcement</label>
            <div><Button type="submit">Schedule</Button></div>
        </Form>
    </Card.Content></Card.Root>
    <Card.Root><Card.Header><Card.Title>Maintenance history</Card.Title></Card.Header><Card.Content class="overflow-x-auto"><table class="w-full text-left text-sm"><thead><tr><th>Title / type</th><th>Reason</th><th>Scheduled window</th><th>Status</th><th>Created by</th><th>Reference</th><th>Actions</th></tr></thead><tbody>
        {#each windows.data as row}<tr class="border-t"><td class="py-3">{row.title}<br /><span class="text-muted-foreground">{row.type}</span></td><td>{row.reason}</td><td>{row.scheduled_display}<br />Actual: {row.actual_display}</td><td>{row.status}</td><td>{row.creator?.name ?? 'CLI / deleted user'}<br />Started: {row.starter?.name ?? '—'}<br />Completed: {row.completer?.name ?? '—'}</td><td>{row.deployment_ref ?? '—'}</td><td class="space-y-2">{#if row.status === 'scheduled'}
            <details><summary class="cursor-pointer underline">Edit</summary><Form action={`/admin/maintenance/${row.id}`} method="put" class="grid min-w-72 gap-2 py-2">
                <Input name="title" value={row.title} required /><select class="h-10 rounded-md border bg-background px-3" name="type" value={row.type}><option value="infrastructure">Infrastructure</option><option value="deployment">Deployment</option><option value="security">Security</option><option value="database">Database</option><option value="other">Other</option></select>
                <Textarea name="reason" value={row.reason} required /><Textarea name="public_message" value={row.public_message} required /><Input type="datetime-local" name="scheduled_start_at" value={row.start_local} required /><Input type="datetime-local" name="scheduled_end_at" value={row.end_local} required /><Input name="deployment_ref" value={row.deployment_ref ?? ''} /><Textarea name="operator_notes" value={row.operator_notes ?? ''} /><label><input type="checkbox" name="published" value="1" checked={row.published} /> Publish</label><Input type="password" name="current_password" placeholder="Current password" required /><Button size="sm">Save changes</Button>
            </Form></details>
            <Form action={`/admin/maintenance/${row.id}`} method="delete" class="flex gap-1"><Input type="password" name="current_password" autocomplete="current-password" placeholder="Password" required class="w-28" /><Button variant="destructive" size="sm">Cancel</Button></Form>
        {/if}</td></tr>{/each}
    </tbody></table><nav aria-label="Maintenance history pages" class="mt-4 flex gap-2">{#each windows.links as link}<Link href={link.url ?? '#'} class="rounded border px-2 py-1" aria-current={link.active ? 'page' : undefined}>{link.label.replace(/&laquo;|&raquo;/g, '') || '…'}</Link>{/each}</nav></Card.Content></Card.Root>
</main>
