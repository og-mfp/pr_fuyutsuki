<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "System Health & Maintenance", href: "/admin/maintenance" }] };
</script>

<script lang="ts">
import { Form, Link, router } from "@inertiajs/svelte";
    import {
        columnFilteringFeature,
        columnVisibilityFeature,
        createFilteredRowModel,
        createPaginatedRowModel,
        createSortedRowModel,
        createTable,
        rowPaginationFeature,
        rowSortingFeature,
        tableFeatures,
        type ColumnDef,
    } from "@tanstack/svelte-table";
    import AppHead from "@/components/AppHead.svelte";
    import InputError from "@/components/InputError.svelte";
    import DataTable from "@/components/shared/DataTable.svelte";
    import DatePickerInput from "@/components/shared/DatePickerInput.svelte";
    import FormField from "@/components/shared/FormField.svelte";
    import PageHeader from "@/components/shared/PageHeader.svelte";
    import { Button, buttonVariants } from "@/components/ui/button";
    import * as Card from "@/components/ui/card";
    import * as Dialog from "@/components/ui/dialog";
    import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
    import * as Field from "@/components/ui/field";
    import { Input } from "@/components/ui/input";
    import { Textarea } from "@/components/ui/textarea";
    import { Spinner } from "@/components/ui/spinner";

    type Window = { id: number; title: string; type: string; reason: string; public_message: string; scheduled_start_at: string; scheduled_end_at: string; start_local: string; end_local: string; scheduled_display: string; actual_display: string; recovery_display: string | null; closed_display: string | null; status: string; started_by_operator?: string | null; completed_by_operator?: string | null; deployment_ref?: string; operator_notes?: string; published: boolean; creator?: { name: string }; starter?: { name: string }; completer?: { name: string } };
    let { health, settings, windows, filters, upcoming, active, activeReason, next, lastCompleted, historyCount, maintenanceState, maintenanceConsistent, maintenanceAcknowledged, unresolvedIncidents, incompleteOperations, nextIncident, lastReconciliation, lastNativeEvent, diagnosticEvents }: { diagnosticEvents: DiagnosticEvent[]; health: { application: string; database: string; cache: string; queue: { driver: string; backend_status: string; worker_status: string }; installation_owner: string; maintenance: { driver: string; store: string } }; settings: { heading: string; description: string; support_contact: string; scheduled_window: string; retry_after: number; announcement_lead_hours: number }; windows?: { data: Window[]; current_page: number; last_page: number; per_page: number; total: number }; filters: { search: string; sort: string; direction: "asc" | "desc"; per_page: number }; upcoming: number; active: boolean | null; activeReason: string | null; next: { title: string; scheduled_start_at: string } | null; lastCompleted: string | null; historyCount: number; maintenanceState: string; maintenanceConsistent: boolean; maintenanceAcknowledged: boolean; unresolvedIncidents: number; incompleteOperations: number[]; nextIncident: { command: string; observed_at: string } | null; lastReconciliation: { explanation: string; observed_at: string; operator: string } | null; lastNativeEvent: { command: string; exit_code: number; actual_active: boolean | null; observed_at: string } | null } = $props();
    type DiagnosticEvent = { reference_id: string; error_code: string; http_status: number; severity: string; route_name: string | null; exception_class: string | null; summary: string; user_id: number | null; occured_at: string };

    let diagnosticSelected = $state<DiagnosticEvent | null>(null);
    let diagnosticOpen = $state(false);
    let createOpen = $state(false);
    let createConfirmOpen = $state(false);
    let settingsConfirmOpen = $state(false);
    let reconcileConfirmOpen = $state(false);
    let editOpen = $state(false);
    let cancelOpen = $state(false);
    let selected = $state<Window | null>(null);

    const features = tableFeatures({
        columnFilteringFeature,
        columnVisibilityFeature,
    });
    const columns: ColumnDef<typeof features, Window>[] = [
        { accessorKey: "id", header: "ID" },
        {
            id: "title",
            accessorFn: (row) =>
                `${row.title} ${row.type} ${row.reason} ${row.status}`,
            header: "Title / type",
            filterFn: (row, _id, value: string) =>
                `${row.original.title} ${row.original.type} ${row.original.reason} ${row.original.status}`
                    .toLowerCase()
                    .includes(value.toLowerCase()),
        },
        { accessorKey: "reason", header: "Reason" },
        {
            id: "schedule",
            accessorKey: "scheduled_display",
            header: "Scheduled window",
        },
        { accessorKey: "status", header: "Status" },
        {
            id: "created_by",
            accessorFn: (row) => row.creator?.name ?? "CLI / deleted user",
            header: "Created by",
        },
        {
            id: "reference",
            accessorFn: (row) => row.deployment_ref ?? "—",
            header: "Reference",
        },
        {
            id: "actions",
            header: "Actions",
            enableHiding: false,
        },
    ];
    const table = createTable({
        features,
        columns,
        get data() {
            return windows?.data ?? [];
        },
        getRowId: (row) => String(row.id),
    });
    const diagnosticFeatures = tableFeatures({
        columnFilteringFeature,
        filteredRowModel: createFilteredRowModel(),
        columnVisibilityFeature,
        rowSortingFeature,
        sortedRowModel: createSortedRowModel(),
        rowPaginationFeature,
        paginatedRowModel: createPaginatedRowModel(),
    });
    const diagnosticColumns: ColumnDef<typeof diagnosticFeatures, DiagnosticEvent>[] = [
        { accessorKey: "occured_at", header: "Occurred", enableSorting: false },
        {
            accessorKey: "error_code",
            header: "Code",
            filterFn: (row, _id, value: string) =>
                `${row.original.reference_id} ${row.original.error_code} ${row.original.http_status} ${row.original.severity} ${row.original.route_name ?? ""} ${row.original.exception_class ?? ""} ${row.original.summary}`
                    .toLowerCase()
                    .includes(value.toLowerCase()),
        },
        { accessorKey: "http_status", header: "Status" },
        { accessorKey: "summary", header: "Summary" },
        { id: "details", header: "Actions", enableHiding: false, enableSorting: false },
    ];
    const diagnosticTable = createTable({
        features: diagnosticFeatures,
        columns: diagnosticColumns,
        get data() { return diagnosticEvents; },
        getRowId: (event) => event.reference_id,
        initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
    });

    function visit(changes: Record<string, string | number>) {
        router.get("/admin/maintenance", { search: filters.search, sort: filters.sort, direction: filters.direction, per_page: filters.per_page, ...changes }, { replace: true, preserveState: true, preserveScroll: true });
    }

    function open(row: Window, dialog: "edit" | "cancel") {
        selected = row;
        if (dialog === "edit") editOpen = true;
        else cancelOpen = true;
    }

    function confirmCreate(form: HTMLFormElement) {
        const start = [...form.querySelectorAll<HTMLInputElement>('input[name="scheduled_start_at"]')].find((input) => input.value) ?? null;
        const end = [...form.querySelectorAll<HTMLInputElement>('input[name="scheduled_end_at"]')].find((input) => input.value) ?? null;
        const endField = document.getElementById("scheduled_end_at") as HTMLInputElement | null;
        const orderError = "Estimated completion must be after the scheduled start.";
        if (start?.value && end?.value && end.value <= start.value) {
            endField?.setCustomValidity(orderError);
            endField?.reportValidity();
            return;
        }
        if (endField?.validationMessage === orderError) endField.setCustomValidity("");
        if (form.reportValidity()) createConfirmOpen = true;
    }
</script>

<AppHead title="System Health & Maintenance" />
{#if windows}
<main class="space-y-6 p-4 md:p-6">
    <PageHeader title="System Health & Maintenance" description="Maintenance activation remains CLI-controlled.">{#snippet actions()}<Link href="/admin/configuration" class={buttonVariants({ variant: "outline" })}>Configuration</Link>{/snippet}</PageHeader>
    <Card.Root><Card.Header><Card.Title>System health check</Card.Title><Card.Description>Checks run when this page loads. Cache is read-only; queue workers are not monitored.</Card.Description></Card.Header><Card.Content class="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
        <p>Application: <strong>{health.application}</strong></p><p>Database: <strong>{health.database}</strong></p><p>Cache: <strong>{health.cache}</strong></p><p>Queue driver: <strong>{health.queue.driver}</strong></p><p>Queue backend: <strong>{health.queue.backend_status.replaceAll('_', ' ')}</strong></p><p>Queue worker: <strong>{health.queue.worker_status.replaceAll('_', ' ')}</strong></p><p>Installation owner: <strong>{health.installation_owner}</strong></p><p>Maintenance driver / store: <strong>{health.maintenance.driver} / {health.maintenance.store}</strong></p>
    </Card.Content></Card.Root>
    <Card.Root><Card.Header><Card.Title>Public maintenance settings</Card.Title><Card.Description>Settings are captured when managed maintenance starts.</Card.Description></Card.Header><Card.Content>
        <Form action="/admin/configuration/health_maintenance" method="put" class="grid gap-4 md:grid-cols-2">
            {#snippet children({ errors, processing })}
                <Field.Field><Field.Label for="maintenance-heading">Heading</Field.Label><Input id="maintenance-heading" name="heading" value={settings.heading} required maxlength={160} /><InputError message={errors.heading} /></Field.Field>
                <Field.Field><Field.Label for="maintenance-contact">Support contact</Field.Label><Input id="maintenance-contact" name="support_contact" value={settings.support_contact} maxlength={255} /><InputError message={errors.support_contact} /></Field.Field>
                <Field.Field><Field.Label for="maintenance-description">Description</Field.Label><Textarea id="maintenance-description" name="description" value={settings.description} required maxlength={1000} /><InputError message={errors.description} /></Field.Field>
                <Field.Field><Field.Label for="maintenance-window">Scheduled window</Field.Label><Input id="maintenance-window" name="scheduled_window" value={settings.scheduled_window} maxlength={255} /><InputError message={errors.scheduled_window} /></Field.Field>
                <Field.Field><Field.Label for="maintenance-retry">Retry interval (seconds; zero omits the header)</Field.Label><Input id="maintenance-retry" name="retry_after" type="number" min={0} max={86400} value={settings.retry_after} required /><InputError message={errors.retry_after} /></Field.Field>
                <Field.Field><Field.Label for="maintenance-lead">Announcement lead time (hours)</Field.Label><Input id="maintenance-lead" name="announcement_lead_hours" type="number" min={1} max={720} value={settings.announcement_lead_hours} required /><InputError message={errors.announcement_lead_hours} /></Field.Field>
                <Field.Field><Field.Label for="maintenance-settings-password">Current password</Field.Label><Input id="maintenance-settings-password" name="current_password" type="password" autocomplete="current-password" /><InputError message={errors.current_password} /></Field.Field>
                <div class="flex items-end"><Button type="submit" disabled={processing}>Save maintenance settings</Button></div>
            {/snippet}
        </Form>
    </Card.Content></Card.Root>
    <Card.Root><Card.Header><Card.Title>Overview</Card.Title></Card.Header><Card.Content><p>Actual Laravel state: <strong>{maintenanceState === 'unknown' || active === null ? 'Status unavailable' : active ? 'Maintenance active' : 'Operational'}</strong></p>{#if maintenanceState !== 'unknown' && active}<p>Current reason: {activeReason ?? 'Unknown / untracked maintenance'}</p>{/if}<p>Next scheduled maintenance: {next ? `${next.title} (${next.scheduled_start_at})` : 'None'}</p><p>Last completed: {lastCompleted ?? 'None'}</p><p>Upcoming operations: {upcoming} · History records: {historyCount}</p></Card.Content></Card.Root>
    <Card.Root><Card.Header><Card.Title>Native state reconciliation</Card.Title><Card.Description>Reconciliation records observed state and explanation. It never changes Laravel maintenance mode or invents operation timestamps.</Card.Description></Card.Header><Card.Content class="space-y-3">
        <p>Integrity: <strong>{maintenanceState === 'unknown' ? 'Status unavailable' : !maintenanceConsistent ? maintenanceAcknowledged ? `Needs review — reconciled (${maintenanceState})` : `Needs review (${maintenanceState})` : unresolvedIncidents > 0 ? 'Needs review — unresolved incidents' : 'Healthy'}</strong></p>
        {#if maintenanceState !== 'unknown'}
        <p>Unresolved native incidents: {unresolvedIncidents}{#if nextIncident} · Next: {nextIncident.command} observed at {nextIncident.observed_at}{/if}</p>
        {#if active === false && incompleteOperations.length}<p>Incomplete operations: {incompleteOperations.join(', ')}. Recover each with <code>php artisan maintenance:end --window=ID --summary="..."</code>.</p>{/if}
        {#if lastNativeEvent}<p>Last native Artisan command: <code>php artisan {lastNativeEvent.command}</code>, exit {lastNativeEvent.exit_code}, state {lastNativeEvent.actual_active === null ? 'unknown' : lastNativeEvent.actual_active ? 'active' : 'inactive'} at {lastNativeEvent.observed_at}. Operator identity is not recorded by Laravel.</p>{/if}
        {#if lastReconciliation}<p>Last reconciliation: {lastReconciliation.observed_at} · {lastReconciliation.operator}<br />{lastReconciliation.explanation}</p>{/if}
        {#if unresolvedIncidents > 0 || (!maintenanceConsistent && !maintenanceAcknowledged)}
            <Form action="/admin/maintenance/reconcile" method="post" class="grid max-w-xl gap-3">
                {#snippet children({ errors })}
                    <p>Record an explanation for {nextIncident ? `the ${nextIncident.command} incident observed at ${nextIncident.observed_at}` : 'the current state'}.</p>
                    <Field.Field><Field.Label for="reconcile_explanation">Explain this incident or observed state</Field.Label><Textarea id="reconcile_explanation" name="explanation" required maxlength={4000} /><InputError message={errors.explanation} /></Field.Field>
                    <Field.Field><Field.Label for="reconcile_password">Confirm current password</Field.Label><Input id="reconcile_password" name="current_password" type="password" autocomplete="current-password" required /><InputError message={errors.current_password} /></Field.Field>
                    <Button type="submit">Record reconciliation</Button>
                {/snippet}
            </Form>
        {/if}
        {/if}
    </Card.Content></Card.Root>

    <Card.Root><Card.Header><Card.Title>Recorded application errors</Card.Title><Card.Description>Latest 25 events. Technical logs remain restricted to server-side log access.</Card.Description></Card.Header><Card.Content>
        <DataTable table={diagnosticTable} emptyMessage="No recorded errors." filterColumn="error_code" filterLabel="Search errors" filterPlaceholder="Code, summary, route, or reference" headClass={(id) => id === 'details' ? 'text-right' : ''} cellClass={(id) => id === 'details' ? 'text-right' : ''}>
            {#snippet cell(cell)}
                {#if cell.column.id === "details"}<Button variant="outline" size="sm" onclick={() => { diagnosticSelected = cell.row.original; diagnosticOpen = true; }}>Details</Button>
                {:else if cell.column.id === "error_code"}<span class="font-mono">{cell.getValue()}</span>
                {:else}{cell.getValue()}{/if}
            {/snippet}
        </DataTable>
    </Card.Content></Card.Root>
    <Dialog.Root bind:open={diagnosticOpen}>
        <Dialog.Content class="sm:max-w-2xl">
            {#if diagnosticSelected}<Dialog.Header><Dialog.Title>Diagnostic event details</Dialog.Title><Dialog.Description>Restricted diagnostic metadata; this reference does not grant access to server logs.</Dialog.Description></Dialog.Header>
                <dl class="grid min-w-0 gap-2 text-sm wrap-anywhere"><div><dt class="font-medium">Reference ID</dt><dd class="font-mono">{diagnosticSelected.reference_id}</dd></div><div><dt class="font-medium">Error code / status</dt><dd>{diagnosticSelected.error_code} / {diagnosticSelected.http_status}</dd></div><div><dt class="font-medium">Severity</dt><dd>{diagnosticSelected.severity}</dd></div><div><dt class="font-medium">Summary</dt><dd>{diagnosticSelected.summary}</dd></div><div><dt class="font-medium">Route</dt><dd>{diagnosticSelected.route_name ?? '—'}</dd></div><div><dt class="font-medium">Exception class</dt><dd>{diagnosticSelected.exception_class ?? '—'}</dd></div><div><dt class="font-medium">User ID</dt><dd>{diagnosticSelected.user_id ?? '—'}</dd></div><div><dt class="font-medium">Occurred at</dt><dd>{diagnosticSelected.occured_at}</dd></div></dl>
                <Dialog.Footer><Dialog.Close class={buttonVariants({ variant: "outline" })}>Close</Dialog.Close></Dialog.Footer>
            {/if}
        </Dialog.Content>
    </Dialog.Root>
    <section class="flex flex-wrap items-center justify-between gap-3">
        <div>
            <h2 class="text-xl font-semibold">Maintenance schedules</h2>
            <p class="text-sm text-muted-foreground">Records maintenance</p>
        </div>
        <Dialog.Root bind:open={createOpen}>
            <Dialog.Trigger class={buttonVariants({ variant: "outline" })}
                >Schedule maintenance</Dialog.Trigger
            >
            <Dialog.Content class="max-h-[90vh] overflow-hidden sm:max-w-2xl">
                <Dialog.Header
                    ><Dialog.Title>Schedule maintenance</Dialog.Title
                    ><Dialog.Description
                        >Set internal details, public announcement, and
                        schedule. Confirm with your current password.</Dialog.Description
                    ></Dialog.Header
                >
                <div
                    class="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4"
                >
                    <Form
                        id="maintenance-create-form"
                        action="/admin/maintenance"
                        method="post"
                        resetOnSuccess
                        onSuccess={() => {
                            createOpen = false;
                            createConfirmOpen = false;
                        }}
                    >
                        {#snippet children({ errors, processing })}
                            <div class="grid gap-4 md:grid-cols-2">
                                <FormField id="title" name="title" label="Title" required maxlength={160} error={errors.title} />
                                <Field.Field
                                    ><Field.Label for="type">Type</Field.Label
                                    ><select
                                        class="h-10 rounded-md border bg-background px-3"
                                        id="type"
                                        name="type"
                                        ><option value="infrastructure"
                                            >Infrastructure</option
                                        ><option value="deployment"
                                            >Deployment</option
                                        ><option value="security"
                                            >Security</option
                                        ><option value="database"
                                            >Database</option
                                        ><option value="other">Other</option
                                        ></select
                                    ><InputError
                                        message={errors.type}
                                    /></Field.Field
                                >
                                <Field.Field
                                    ><Field.Label for="reason"
                                        >Internal reason</Field.Label
                                    ><Textarea
                                        id="reason"
                                        name="reason"
                                        required
                                        maxlength={2000}
                                    /><InputError
                                        message={errors.reason}
                                    /></Field.Field
                                >
                                <Field.Field
                                    ><Field.Label for="public_message"
                                        >Public announcement</Field.Label
                                    ><Textarea
                                        id="public_message"
                                        name="public_message"
                                        required
                                        maxlength={2000}
                                    /><InputError
                                        message={errors.public_message}
                                    /></Field.Field
                                >
                                <FormField id="scheduled_start_at" name="scheduled_start_at" label="Scheduled start" type="datetime-local" required error={errors.scheduled_start_at} />
                                <FormField id="scheduled_end_at" name="scheduled_end_at" label="Estimated completion" type="datetime-local" required error={errors.scheduled_end_at} />
                                <FormField id="deployment_ref" name="deployment_ref" label="Deployment reference" maxlength={160} error={errors.deployment_ref} />
                                <Field.Field
                                    ><Field.Label for="operator_notes"
                                        >Operator notes</Field.Label
                                    ><Textarea
                                        id="operator_notes"
                                        name="operator_notes"
                                        maxlength={4000}
                                    /><InputError
                                        message={errors.operator_notes}
                                    /></Field.Field
                                >
                                <label
                                    class="flex items-center gap-2 self-center"
                                    ><input
                                        type="checkbox"
                                        name="published"
                                        value="1"
                                        checked
                                    /> Publish announcement</label
                                >
                            </div>
                            {#if createConfirmOpen}<Dialog.Root bind:open={createConfirmOpen}>
                                <Dialog.Content>
                                    <Dialog.Header
                                        ><Dialog.Title
                                            >Confirm schedule</Dialog.Title
                                        ><Dialog.Description
                                            >Enter your current password to
                                            create this maintenance schedule.</Dialog.Description
                                        ></Dialog.Header
                                    >
                                    <Field.Field
                                        ><Field.Label for="create_password"
                                            >Confirm current password</Field.Label
                                        ><Input
                                            id="create_password"
                                            form="maintenance-create-form"
                                            name="current_password"
                                            type="password"
                                            autocomplete="current-password"
                                            required
                                        /><InputError
                                            message={errors.current_password}
                                        /></Field.Field
                                    >
                                    <Dialog.Footer
                                        ><Button
                                            type="button"
                                            variant="outline"
                                            onclick={() =>
                                                (createConfirmOpen = false)}
                                            >Back</Button
                                        ><Button
                                            type="submit"
                                            form="maintenance-create-form"
                                            disabled={processing}
                                            >Confirm schedule</Button
                                        ></Dialog.Footer
                                    >
                                </Dialog.Content>
                            </Dialog.Root>{/if}
                        {/snippet}
                    </Form>
                </div>
                <Dialog.Footer
                    ><Dialog.Close
                        class={buttonVariants({ variant: "outline" })}
                        >Close</Dialog.Close
                    ><Button
                        type="button"
                        onclick={() => confirmCreate(document.getElementById("maintenance-create-form") as HTMLFormElement)}
                        >Schedule</Button
                    ></Dialog.Footer
                >
            </Dialog.Content>
        </Dialog.Root>
    </section>

    <Card.Root><Card.Header><Card.Title>Maintenance history</Card.Title></Card.Header><Card.Content>
        {#if windows}
        <DataTable {table} emptyMessage="No maintenance windows found." filterColumn="title" filterLabel="Search schedules" filterPlaceholder="Title, type, reason, or status" server={{ currentPage: windows.current_page, lastPage: windows.last_page, perPage: windows.per_page, total: windows.total, search: filters.search, sort: filters.sort, direction: filters.direction, sortableColumns: ["id", "title", "reason", "schedule", "status", "reference"], onSearch: (search) => visit({ search, page: 1 }), onPageChange: (page) => visit({ page }), onPerPageChange: (per_page) => visit({ per_page, page: 1 }), onSort: (sort) => visit({ sort, direction: filters.sort === sort && filters.direction === "asc" ? "desc" : "asc", page: 1 })}} headClass={(id) => id === 'actions' ? 'text-right' : ''} cellClass={(id) => id === 'title' ? 'font-medium' : id === 'reason' ? 'max-w-64 truncate' : id === 'actions' ? 'text-right' : ''} cellTitle={(cell) => cell.column.id === 'reason' ? String(cell.getValue()) : undefined}>
            {#snippet cell(cell)}
                {@const row = cell.row.original}
                {#if cell.column.id === 'id'}{row.id}
                {:else if cell.column.id === 'title'}{row.title}<br /><span class="text-muted-foreground">{row.type}</span>
                {:else if cell.column.id === 'schedule'}{row.scheduled_display}<br /><span class="text-muted-foreground">Actual: {row.actual_display}{#if row.recovery_display}<br />Recovery observed: {row.recovery_display}{/if}{#if row.closed_display}<br />Record closed: {row.closed_display}{/if}</span>
                {:else if cell.column.id === 'created_by'}{row.creator?.name ?? 'CLI / deleted user'}<br /><span class="text-muted-foreground">Started: {row.starter?.name ?? row.started_by_operator ?? '—'} · Completed: {row.completer?.name ?? row.completed_by_operator ?? '—'}</span>
                {:else if cell.column.id === 'actions'}
                    <DropdownMenu>
                        <DropdownMenuTrigger>{#snippet child({ props })}<Button {...props} variant="outline" size="sm" disabled={row.status !== 'scheduled'}>Actions</Button>{/snippet}</DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onclick={() => open(row, 'edit')}>Edit</DropdownMenuItem>
                            <DropdownMenuItem variant="destructive" onclick={() => open(row, 'cancel')}>Cancel</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                {:else}{cell.getValue()}{/if}
            {/snippet}
        </DataTable>
        {:else}
        <div class="flex min-h-56 items-center justify-center">
            <Spinner aria-label="Loading maintenance windows" class="size-7" />
        </div>
        {/if}
    </Card.Content></Card.Root>

    <Dialog.Root bind:open={editOpen}>
        <Dialog.Content class="max-h-[90vh] overflow-hidden sm:max-w-2xl">
            {#if selected}
                {@const selectedWindow = selected}
                <Dialog.Header
                    ><Dialog.Title>Edit {selectedWindow.title}</Dialog.Title
                    ><Dialog.Description
                        >Update this scheduled window. Confirm with your current
                        password.</Dialog.Description
                    ></Dialog.Header
                >
                <div
                    class="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4"
                >
                    <Form
                        id="maintenance-edit-form"
                        action={`/admin/maintenance/${selectedWindow.id}`}
                        method="put"
                        onSuccess={() => (editOpen = false)}
                    >
                        {#snippet children({ errors })}
                            <div class="grid gap-3">
                                <Field.Field
                                    ><Field.Label for="edit-title"
                                        >Title</Field.Label
                                    ><Input
                                        id="edit-title"
                                        name="title"
                                        value={selectedWindow.title}
                                        required
                                    /><InputError
                                        message={errors.title}
                                    /></Field.Field
                                >
                                <Field.Field
                                    ><Field.Label for="edit-type"
                                        >Type</Field.Label
                                    ><select
                                        class="h-10 rounded-md border bg-background px-3"
                                        id="edit-type"
                                        name="type"
                                        value={selectedWindow.type}
                                        ><option value="infrastructure"
                                            >Infrastructure</option
                                        ><option value="deployment"
                                            >Deployment</option
                                        ><option value="security"
                                            >Security</option
                                        ><option value="database"
                                            >Database</option
                                        ><option value="other">Other</option
                                        ></select
                                    ><InputError
                                        message={errors.type}
                                    /></Field.Field
                                >
                                <Field.Field
                                    ><Field.Label for="edit-reason"
                                        >Internal reason</Field.Label
                                    ><Textarea
                                        id="edit-reason"
                                        name="reason"
                                        value={selectedWindow.reason}
                                        required
                                    /><InputError
                                        message={errors.reason}
                                    /></Field.Field
                                >
                                <Field.Field
                                    ><Field.Label for="edit-message"
                                        >Public announcement</Field.Label
                                    ><Textarea
                                        id="edit-message"
                                        name="public_message"
                                        value={selectedWindow.public_message}
                                        required
                                    /><InputError
                                        message={errors.public_message}
                                    /></Field.Field
                                >
                                <Field.Field
                                    ><Field.Label for="edit-start"
                                        >Scheduled start</Field.Label
                                    ><DatePickerInput
                                        id="edit-start"
                                        label="Scheduled start"
                                        type="datetime-local"
                                        name="scheduled_start_at"
                                        value={selectedWindow.start_local}
                                        required
                                    /><InputError
                                        message={errors.scheduled_start_at}
                                    /></Field.Field
                                >
                                <Field.Field
                                    ><Field.Label for="edit-end"
                                        >Estimated completion</Field.Label
                                    ><DatePickerInput
                                        id="edit-end"
                                        label="Estimated completion"
                                        type="datetime-local"
                                        name="scheduled_end_at"
                                        value={selectedWindow.end_local}
                                        required
                                    /><InputError
                                        message={errors.scheduled_end_at}
                                    /></Field.Field
                                >
                                <Field.Field
                                    ><Field.Label for="edit-reference"
                                        >Deployment reference</Field.Label
                                    ><Input
                                        id="edit-reference"
                                        name="deployment_ref"
                                        value={selectedWindow.deployment_ref ??
                                            ""}
                                    /><InputError
                                        message={errors.deployment_ref}
                                    /></Field.Field
                                >
                                <Field.Field
                                    ><Field.Label for="edit-notes"
                                        >Operator notes</Field.Label
                                    ><Textarea
                                        id="edit-notes"
                                        name="operator_notes"
                                        value={selectedWindow.operator_notes ??
                                            ""}
                                    /><InputError
                                        message={errors.operator_notes}
                                    /></Field.Field
                                >
                                <label class="flex items-center gap-2"
                                    ><input
                                        type="checkbox"
                                        name="published"
                                        value="1"
                                        checked={selectedWindow.published}
                                    /> Publish announcement</label
                                >
                                <Field.Field
                                    ><Field.Label for="edit-password"
                                        >Confirm current password</Field.Label
                                    ><Input
                                        id="edit-password"
                                        name="current_password"
                                        type="password"
                                        autocomplete="current-password"
                                        required
                                    /><InputError
                                        message={errors.current_password}
                                    /></Field.Field
                                >
                            </div>
                        {/snippet}
                    </Form>
                </div>
                <Dialog.Footer
                    ><Dialog.Close
                        class={buttonVariants({ variant: "outline" })}
                        >Close</Dialog.Close
                    ><Button type="submit" form="maintenance-edit-form"
                        >Save changes</Button
                    ></Dialog.Footer
                >
            {/if}
        </Dialog.Content>
    </Dialog.Root>

    <Dialog.Root bind:open={cancelOpen}>
        <Dialog.Content>
            {#if selected}
                <Dialog.Header
                    ><Dialog.Title>Cancel {selected.title}?</Dialog.Title
                    ><Dialog.Description
                        >This scheduled window and its public announcement will
                        be cancelled.</Dialog.Description
                    ></Dialog.Header
                >
                <Form
                    action={`/admin/maintenance/${selected.id}`}
                    method="delete"
                    onSuccess={() => (cancelOpen = false)}
                    class="grid gap-3"
                >
                    {#snippet children({ errors, processing })}
                        <Field.Field
                            ><Field.Label for="cancel-password"
                                >Confirm current password</Field.Label
                            ><Input
                                id="cancel-password"
                                name="current_password"
                                type="password"
                                autocomplete="current-password"
                                required
                            /><InputError
                                message={errors.current_password}
                            /></Field.Field
                        >
                        <Dialog.Footer
                            ><Dialog.Close
                                >{#snippet child({ props })}<Button
                                        {...props}
                                        variant="outline">Keep schedule</Button
                                    >{/snippet}</Dialog.Close
                            ><Button
                                type="submit"
                                variant="destructive"
                                disabled={processing}>Cancel schedule</Button
                            ></Dialog.Footer
                        >
                    {/snippet}
                </Form>
            {/if}
        </Dialog.Content>
    </Dialog.Root>
</main>
{:else}
<main class="flex min-h-64 items-center justify-center p-4 md:p-6">
    <Spinner aria-label="Loading maintenance page" class="size-7" />
</main>
{/if}
