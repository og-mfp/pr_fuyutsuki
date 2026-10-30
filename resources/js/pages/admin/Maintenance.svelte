<script lang="ts">
    import { Form, Link } from "@inertiajs/svelte";
    import {
        columnFilteringFeature,
        columnVisibilityFeature,
        createFilteredRowModel,
        createSortedRowModel,
        createTable,
        FlexRender,
        rowSortingFeature,
        tableFeatures,
        type ColumnDef,
    } from "@tanstack/svelte-table";
    import AppHead from "@/components/AppHead.svelte";
    import InputError from "@/components/InputError.svelte";
    import DataTable from "@/components/shared/DataTable.svelte";
    import PageHeader from "@/components/shared/PageHeader.svelte";
    import { Button, buttonVariants } from "@/components/ui/button";
    import * as Card from "@/components/ui/card";
    import * as Dialog from "@/components/ui/dialog";
    import * as Field from "@/components/ui/field";
    import { Input } from "@/components/ui/input";
    import { Textarea } from "@/components/ui/textarea";

    type Window = {
        id: number;
        title: string;
        type: string;
        reason: string;
        public_message: string;
        scheduled_start_at: string;
        scheduled_end_at: string;
        start_local: string;
        end_local: string;
        scheduled_display: string;
        actual_display: string;
        status: string;
        deployment_ref?: string;
        operator_notes?: string;
        published: boolean;
        creator?: { name: string };
        starter?: { name: string };
        completer?: { name: string };
    };
    let {
        health,
        settings,
        windows,
        upcoming,
        active,
        activeReason,
        next,
        lastCompleted,
        historyCount,
        maintenanceState,
        maintenanceConsistent,
        maintenanceAcknowledged,
        lastReconciliation,
        lastNativeEvent,
    }: {
        health: {
            application: string;
            database: string;
            cache: string;
            queue: {
                driver: string;
                backend_status: string;
                worker_status: string;
            };
            installation_owner: string;
            maintenance: { driver: string; store: string };
        };
        settings: {
            heading: string;
            description: string;
            support_contact: string;
            scheduled_window: string;
            retry_after: number;
            announcement_lead_hours: number;
        };
        windows: {
            data: Window[];
            links: { url: string | null; label: string; active: boolean }[];
        };
        upcoming: number;
        active: boolean | null;
        activeReason: string | null;
        next: { title: string; scheduled_start_at: string } | null;
        lastCompleted: string | null;
        historyCount: number;
        maintenanceState: string;
        maintenanceConsistent: boolean;
        maintenanceAcknowledged: boolean;
        lastReconciliation: {
            explanation: string;
            observed_at: string;
            operator: string;
        } | null;
        lastNativeEvent: {
            command: string;
            exit_code: number;
            actual_active: boolean | null;
            observed_at: string;
        } | null;
    } = $props();
    let createOpen = $state(false);
    let createConfirmOpen = $state(false);
    let settingsConfirmOpen = $state(false);
    let reconcileConfirmOpen = $state(false);
    let editOpen = $state(false);
    let cancelOpen = $state(false);
    let selected = $state<Window | null>(null);

    const features = tableFeatures({
        columnFilteringFeature,
        filteredRowModel: createFilteredRowModel(),
        columnVisibilityFeature,
        rowSortingFeature,
        sortedRowModel: createSortedRowModel(),
    });
    const columns: ColumnDef<typeof features, Window>[] = [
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
            enableSorting: false,
            enableHiding: false,
        },
    ];
    const table = createTable({
        features,
        columns,
        get data() {
            return windows.data;
        },
        getRowId: (row) => String(row.id),
    });

    function open(row: Window, dialog: "edit" | "cancel") {
        selected = row;
        if (dialog === "edit") editOpen = true;
        else cancelOpen = true;
    }
</script>

<AppHead title="System Health & Maintenance" />
<main class="space-y-6 p-4 md:p-6">
    <PageHeader
        title="System Health & Maintenance"
        description="Maintenance activation remains CLI-controlled."
    >
        {#snippet actions()}{/snippet}
    </PageHeader>
    <Card.Root>
        <Card.Header>
            <Card.Title>System health check</Card.Title>
            <Card.Description
                >Checks run when this page loads. Cache is read-only; queue
                workers are not monitored.</Card.Description
            >
        </Card.Header>
        <Card.Content class="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <p>Application: <strong>{health.application}</strong></p>
            <p>Database: <strong>{health.database}</strong></p>
            <p>Cache: <strong>{health.cache}</strong></p>
            <p>Queue driver: <strong>{health.queue.driver}</strong></p>
            <p>
                Queue backend: <strong
                    >{health.queue.backend_status.replaceAll("_", " ")}</strong
                >
            </p>
            <p>
                Queue worker: <strong
                    >{health.queue.worker_status.replaceAll("_", " ")}</strong
                >
            </p>
            <p>
                Installation owner: <strong>{health.installation_owner}</strong>
            </p>
            <p>
                Maintenance driver / store: <strong
                    >{health.maintenance.driver} / {health.maintenance
                        .store}</strong
                >
            </p>
        </Card.Content>
    </Card.Root>
    <Card.Root>
        <Card.Header>
            <Card.Title>Public maintenance settings</Card.Title>
            <Card.Description
                >Settings are captured when managed maintenance starts.</Card.Description
            >
        </Card.Header>
        <Card.Content>
            <Form
                id="maintenance-settings-form"
                action="/admin/configuration/health_maintenance"
                method="put"
                class="grid gap-4 md:grid-cols-2"
            >
                {#snippet children({ errors, processing })}
                    <Field.Field>
                        <Field.Label for="maintenance-heading"
                            >Heading</Field.Label
                        >
                        <Input
                            id="maintenance-heading"
                            name="heading"
                            value={settings.heading}
                            required
                            maxlength={160}
                        /><InputError message={errors.heading} />
                    </Field.Field>
                    <Field.Field>
                        <Field.Label for="maintenance-contact"
                            >Support contact</Field.Label
                        >
                        <Input
                            id="maintenance-contact"
                            name="support_contact"
                            value={settings.support_contact}
                            maxlength={255}
                        /><InputError message={errors.support_contact} />
                    </Field.Field>
                    <Field.Field>
                        <Field.Label for="maintenance-description"
                            >Description</Field.Label
                        >
                        <Textarea
                            id="maintenance-description"
                            name="description"
                            value={settings.description}
                            required
                            maxlength={1000}
                        /><InputError message={errors.description} />
                    </Field.Field>
                    <Field.Field>
                        <Field.Label for="maintenance-window"
                            >Scheduled window</Field.Label
                        >
                        <Input
                            id="maintenance-window"
                            name="scheduled_window"
                            value={settings.scheduled_window}
                            maxlength={255}
                        /><InputError message={errors.scheduled_window} />
                    </Field.Field>
                    <Field.Field>
                        <Field.Label for="maintenance-retry"
                            >Retry interval (seconds; zero omits the header)</Field.Label
                        >
                        <Input
                            id="maintenance-retry"
                            name="retry_after"
                            type="number"
                            min={0}
                            max={86400}
                            value={settings.retry_after}
                            required
                        /><InputError message={errors.retry_after} />
                    </Field.Field>
                    <Field.Field>
                        <Field.Label for="maintenance-lead"
                            >Announcement lead time (hours)</Field.Label
                        >
                        <Input
                            id="maintenance-lead"
                            name="announcement_lead_hours"
                            type="number"
                            min={1}
                            max={720}
                            value={settings.announcement_lead_hours}
                            required
                        /><InputError
                            message={errors.announcement_lead_hours}
                        />
                    </Field.Field>
                    <div class="flex items-end">
                        <Button
                            type="button"
                            onclick={() => (settingsConfirmOpen = true)}
                            >Save maintenance settings</Button
                        >
                    </div>
                    <Dialog.Root bind:open={settingsConfirmOpen}>
                        <Dialog.Content>
                            <Dialog.Header
                                ><Dialog.Title
                                    >Confirm maintenance settings</Dialog.Title
                                ><Dialog.Description
                                    >Enter your current password to save these
                                    settings.</Dialog.Description
                                ></Dialog.Header
                            >
                            <Field.Field
                                ><Field.Label
                                    for="maintenance-settings-password"
                                    >Current password</Field.Label
                                ><Input
                                    id="maintenance-settings-password"
                                    form="maintenance-settings-form"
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
                                        (settingsConfirmOpen = false)}
                                    >Back</Button
                                ><Button
                                    type="submit"
                                    form="maintenance-settings-form"
                                    disabled={processing}
                                    >Confirm and save</Button
                                ></Dialog.Footer
                            >
                        </Dialog.Content>
                    </Dialog.Root>
                {/snippet}
            </Form>
        </Card.Content>
    </Card.Root>
    <Card.Root>
        <Card.Header>
            <Card.Title>Overview</Card.Title>
        </Card.Header>
        <Card.Content>
            <p>
                Actual Laravel state: <strong
                    >{active === null
                        ? "Status unavailable"
                        : active
                          ? "Maintenance active"
                          : "Operational"}</strong
                >
            </p>
            {#if active}<p>
                    Current reason: {activeReason ??
                        "Unknown / untracked maintenance"}
                </p>
            {/if}
            <p>
                Next scheduled maintenance: {next
                    ? `${next.title} (${next.scheduled_start_at})`
                    : "None"}
            </p>
            <p>Last completed: {lastCompleted ?? "None"}</p>
            <p>
                Upcoming operations: {upcoming} · History records: {historyCount}
            </p>
        </Card.Content>
    </Card.Root>
    <Card.Root>
        <Card.Header>
            <Card.Title>Native state reconciliation</Card.Title>
            <Card.Description
                >Reconciliation records observed state and explanation. It never
                changes Laravel maintenance mode or invents operation
                timestamps.</Card.Description
            >
        </Card.Header>
        <Card.Content class="space-y-3">
            <p>
                Consistency: <strong
                    >{maintenanceConsistent
                        ? "Consistent"
                        : maintenanceAcknowledged
                          ? `Inconsistent, reconciled (${maintenanceState})`
                          : `Inconsistent (${maintenanceState})`}</strong
                >
            </p>
            {#if lastNativeEvent}<p>
                    Last native Artisan command: <code
                        >php artisan {lastNativeEvent.command}</code
                    >, exit {lastNativeEvent.exit_code}, state {lastNativeEvent.actual_active ===
                    null
                        ? "unknown"
                        : lastNativeEvent.actual_active
                          ? "active"
                          : "inactive"} at {lastNativeEvent.observed_at}.
                    Operator identity is not recorded by Laravel.
                </p>{/if}
            {#if lastReconciliation}<p>
                    Last reconciliation: {lastReconciliation.observed_at} · {lastReconciliation.operator}<br
                    />{lastReconciliation.explanation}
                </p>{/if}
            {#if !maintenanceConsistent && !maintenanceAcknowledged}
                <Form
                    id="maintenance-reconcile-form"
                    action="/admin/maintenance/reconcile"
                    method="post"
                    class="grid max-w-xl gap-3"
                    onSuccess={() => (reconcileConfirmOpen = false)}
                    onError={(errors) => {
                        if (errors.explanation) reconcileConfirmOpen = false;
                    }}
                >
                    {#snippet children({ errors, processing })}
                        <Field.Field>
                            <Field.Label for="reconcile_explanation"
                                >Document why this observed state is accepted</Field.Label
                            >
                            <Textarea
                                id="reconcile_explanation"
                                name="explanation"
                                required
                                maxlength={4000}
                            /><InputError message={errors.explanation} />
                        </Field.Field>
                        <Button
                            type="button"
                            onclick={() => {
                                const explanation = document.getElementById(
                                    "reconcile_explanation",
                                ) as HTMLTextAreaElement;
                                if (explanation.reportValidity())
                                    reconcileConfirmOpen = true;
                            }}>Record reconciliation</Button
                        >
                        <Dialog.Root bind:open={reconcileConfirmOpen}>
                            <Dialog.Content>
                                <Dialog.Header
                                    ><Dialog.Title
                                        >Confirm reconciliation</Dialog.Title
                                    ><Dialog.Description
                                        >Enter your current password to record
                                        this reconciliation.</Dialog.Description
                                    ></Dialog.Header
                                >
                                <Field.Field
                                    ><Field.Label for="reconcile_password"
                                        >Confirm current password</Field.Label
                                    ><Input
                                        id="reconcile_password"
                                        form="maintenance-reconcile-form"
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
                                            (reconcileConfirmOpen = false)}
                                        >Back</Button
                                    ><Button
                                        type="submit"
                                        form="maintenance-reconcile-form"
                                        disabled={processing}
                                        >Confirm reconciliation</Button
                                    ></Dialog.Footer
                                >
                            </Dialog.Content>
                        </Dialog.Root>
                    {/snippet}
                </Form>
            {/if}
        </Card.Content>
    </Card.Root>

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
                                <Field.Field
                                    ><Field.Label for="title">Title</Field.Label
                                    ><Input
                                        id="title"
                                        name="title"
                                        required
                                        maxlength={160}
                                    /><InputError
                                        message={errors.title}
                                    /></Field.Field
                                >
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
                                <Field.Field
                                    ><Field.Label for="scheduled_start_at"
                                        >Scheduled start</Field.Label
                                    ><Input
                                        id="scheduled_start_at"
                                        type="datetime-local"
                                        name="scheduled_start_at"
                                        required
                                    /><InputError
                                        message={errors.scheduled_start_at}
                                    /></Field.Field
                                >
                                <Field.Field
                                    ><Field.Label for="scheduled_end_at"
                                        >Estimated completion</Field.Label
                                    ><Input
                                        id="scheduled_end_at"
                                        type="datetime-local"
                                        name="scheduled_end_at"
                                        required
                                    /><InputError
                                        message={errors.scheduled_end_at}
                                    /></Field.Field
                                >
                                <Field.Field
                                    ><Field.Label for="deployment_ref"
                                        >Deployment reference</Field.Label
                                    ><Input
                                        id="deployment_ref"
                                        name="deployment_ref"
                                        maxlength={160}
                                    /><InputError
                                        message={errors.deployment_ref}
                                    /></Field.Field
                                >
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
                            <Dialog.Root bind:open={createConfirmOpen}>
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
                            </Dialog.Root>
                        {/snippet}
                    </Form>
                </div>
                <Dialog.Footer
                    ><Dialog.Close
                        class={buttonVariants({ variant: "outline" })}
                        >Close</Dialog.Close
                    ><Button
                        type="button"
                        onclick={() => (createConfirmOpen = true)}
                        >Schedule</Button
                    ></Dialog.Footer
                >
            </Dialog.Content>
        </Dialog.Root>
    </section>

    <Card.Root>
        <Card.Content class="space-y-4">
            <DataTable
                {table}
                emptyMessage="No maintenance windows found."
                filterColumn="title"
                filterLabel="Search schedules"
                filterPlaceholder="Title, type, reason, or status"
                cellClass={(id) =>
                    id === "title"
                        ? "font-medium"
                        : id === "reason"
                          ? "max-w-64 truncate"
                          : ""}
                cellTitle={(cell) =>
                    cell.column.id === "reason"
                        ? String(cell.getValue())
                        : undefined}
            >
                {#snippet header(header)}<FlexRender {header} />{/snippet}
                {#snippet cell(cell)}
                    {@const row = cell.row.original}
                    {#if cell.column.id === "title"}{row.title}<br /><span
                            class="text-muted-foreground">{row.type}</span
                        >
                    {:else if cell.column.id === "schedule"}{row.scheduled_display}<br
                        /><span class="text-muted-foreground"
                            >Actual: {row.actual_display}</span
                        >
                    {:else if cell.column.id === "created_by"}{row.creator
                            ?.name ?? "CLI / deleted user"}<br /><span
                            class="text-muted-foreground"
                            >Started: {row.starter?.name ?? "—"} · Completed: {row
                                .completer?.name ?? "—"}</span
                        >
                    {:else if cell.column.id === "actions"}
                        {#if row.status === "scheduled"}<div class="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onclick={() => open(row, "edit")}
                                    >Edit</Button
                                ><Button
                                    variant="destructive"
                                    size="sm"
                                    onclick={() => open(row, "cancel")}
                                    >Cancel</Button
                                >
                            </div>{:else}—{/if}
                    {:else}{cell.getValue()}{/if}
                {/snippet}
            </DataTable>
            <nav aria-label="Maintenance history pages" class="flex gap-2">
                {#each windows.links as link}<Link
                        href={link.url ?? "#"}
                        class="rounded border px-2 py-1"
                        aria-current={link.active ? "page" : undefined}
                        >{link.label.replace(/&laquo;|&raquo;/g, "") ||
                            "…"}</Link
                    >{/each}
            </nav>
        </Card.Content></Card.Root
    >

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
                                    ><Input
                                        id="edit-start"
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
                                    ><Input
                                        id="edit-end"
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
