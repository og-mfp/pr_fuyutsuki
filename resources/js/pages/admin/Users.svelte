<script module lang="ts">
    import { dashboard } from "@/routes";

    export const layout = {
        breadcrumbs: [
            {
                title: "Aaa",
            },
        ],
    };
</script>

<script lang="ts">
import { Form, Link, page, router } from "@inertiajs/svelte";
    import {
        columnFilteringFeature,
        columnVisibilityFeature,
        createFilteredRowModel,
        createPaginatedRowModel,
        createSortedRowModel,
        createTable,
        FlexRender,
        rowPaginationFeature,
        rowSortingFeature,
        tableFeatures,
        type ColumnDef,
    } from "@tanstack/svelte-table";
    import AppHead from "@/components/AppHead.svelte";
    import InputError from "@/components/InputError.svelte";
    import PasswordInput from "@/components/PasswordInput.svelte";
    import { Button } from "@/components/ui/button";
    import { Checkbox } from "@/components/ui/checkbox";
    import DataTable from "@/components/shared/DataTable.svelte";
    import FormField from "@/components/shared/FormField.svelte";
    import PageHeader from "@/components/shared/PageHeader.svelte";
    import StatusBadge from "@/components/shared/StatusBadge.svelte";
    import {
        Dialog,
        DialogClose,
        DialogContent,
        DialogDescription,
        DialogFooter,
        DialogHeader,
        DialogTitle,
        DialogTrigger,
    } from "@/components/ui/dialog";
    import {
        DropdownMenu,
        DropdownMenuTrigger,
        DropdownMenuContent,
        DropdownMenuLabel,
        DropdownMenuItem,
        DropdownMenuSeparator,
    } from "@/components/ui/dropdown-menu";
    import { Label } from "@/components/ui/label";
    import * as ScrollArea from "@/components/ui/scroll-area";
    import { can } from "@/lib/can";
    import {
        store,
        update,
        destroy,
        passwordReset,
        verifyEmail,
        freeze,
        unfreeze,
    } from "@/routes/admin/users";

    type Group = {
        id: number;
        name: string;
        slug?: string;
        assignable?: boolean;
    };
    type User = {
        id: number;
        name: string;
        email: string;
        email_verified_at: string | null;
        frozen_at: string | null;
        created_at: string;
        groups: Group[];
        latest_security_event: string | null;
        latest_security_at: string | null;
    };
    let {
        users,
        groups,
        passwordRules,
    }: {
        users: User[];
        groups: Group[];
        passwordRules: string;
    } = $props();
    const permissions = $derived(page.props.auth.user.permissions);
    let createOpen = $state(false);
    let selectedUser = $state<User | null>(null);
    let editOpen = $state(false);
    let resetOpen = $state(false);
    let freezeOpen = $state(false);
    let unfreezeOpen = $state(false);
    let deleteOpen = $state(false);
    const features = tableFeatures({
        columnFilteringFeature,
        filteredRowModel: createFilteredRowModel(),
        columnVisibilityFeature,
        rowSortingFeature,
        sortedRowModel: createSortedRowModel(),
        rowPaginationFeature,
        paginatedRowModel: createPaginatedRowModel(),
    });
    const columns: ColumnDef<typeof features, User>[] = [
        {
            accessorKey: "name",
            header: "Name",
            filterFn: (row, _id, value: string) =>
                `${row.original.name} ${row.original.email}`
                    .toLowerCase()
                    .includes(value.toLowerCase()),
        },
        { accessorKey: "email", header: "Email" },
        {
            id: "groups",
            accessorFn: (user) =>
                user.groups.map((group) => group.name).join(", ") || "None",
            header: "Groups",
        },
        {
            id: "status",
            accessorFn: (user) =>
                `${user.frozen_at ? "Frozen" : "Active"} · ${user.email_verified_at ? "Verified" : "Unverified"}`,
            header: "Status",
        },
        { accessorKey: "created_at", header: "Created" },
        {
            id: "security",
            header: "Recent security activity",
            enableSorting: false,
            enableHiding: false,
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
            return users;
        },
        getRowId: (user) => String(user.id),
        initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
    });
    function openDialog(
        user: User,
        dialog: "edit" | "reset" | "freeze" | "unfreeze" | "delete",
    ) {
        selectedUser = user;
        if (dialog === "edit") editOpen = true;
        if (dialog === "reset") resetOpen = true;
        if (dialog === "freeze") freezeOpen = true;
        if (dialog === "unfreeze") unfreezeOpen = true;
        if (dialog === "delete") deleteOpen = true;
    }
</script>

<AppHead title="Users" />
<div class="space-y-6 p-4">
    <PageHeader title="Users">
        {#snippet actions()}
            {#if can(permissions, "users.create")}
                <Dialog bind:open={createOpen}>
                    <DialogTrigger
                        >{#snippet child({ props })}<Button {...props}
                                >Create user</Button
                            >{/snippet}</DialogTrigger
                    >
                    <DialogContent
                        escapeKeydownBehavior="ignore"
                        interactOutsideBehavior="ignore"
                        class="max-h-[90vh] overflow-hidden sm:max-w-xl"
                    >
                        <ScrollArea.Root
                            viewportClass="max-h-[calc(90vh-2rem)]"
                        >
                            <DialogHeader
                                ><DialogTitle>Create user</DialogTitle
                                ><DialogDescription
                                    >Add a user and optionally assign their
                                    initial groups.</DialogDescription
                                ></DialogHeader
                            >
                            <Form
                                {...store.form()}
                                resetOnSuccess
                                onSuccess={() => (createOpen = false)}
                                class="grid gap-3"
                            >
                                {#snippet children({ errors, processing })}
                                    <FormField
                                        id="new-name"
                                        name="name"
                                        label="Name"
                                        required
                                        error={errors.name}
                                    />
                                    <FormField
                                        id="new-email"
                                        name="email"
                                        label="Email"
                                        type="email"
                                        required
                                        error={errors.email}
                                    />
                                    <Label for="new-password">Password</Label
                                    ><PasswordInput
                                        id="new-password"
                                        name="password"
                                        passwordrules={passwordRules}
                                        required
                                    /><InputError message={errors.password} />
                                    <Label for="new-confirmation"
                                        >Confirm password</Label
                                    ><PasswordInput
                                        id="new-confirmation"
                                        name="password_confirmation"
                                        passwordrules={passwordRules}
                                        required
                                    />
                                    {#if can(permissions, "permissions.assign")}
                                        <fieldset>
                                            <legend class="font-medium"
                                                >Groups</legend
                                            >
                                            <div class="flex flex-wrap gap-3">
                                                {#each groups.filter((group) => group.assignable) as group}<label
                                                        class="flex items-center gap-2"
                                                        ><Checkbox
                                                            name="groups[]"
                                                            value={String(
                                                                group.id,
                                                            )}
                                                        />
                                                        {group.name}</label
                                                    >{/each}
                                            </div>
                                        </fieldset>
                                    {/if}
                                    <InputError message={errors.groups} />
                                    <DialogFooter
                                        ><DialogClose
                                            >{#snippet child({ props })}<Button
                                                    {...props}
                                                    variant="outline"
                                                    >Cancel</Button
                                                >{/snippet}</DialogClose
                                        ><Button
                                            type="submit"
                                            disabled={processing}>Create</Button
                                        ></DialogFooter
                                    >
                                {/snippet}
                            </Form>
                        </ScrollArea.Root>
                    </DialogContent>
                </Dialog>
            {/if}
        {/snippet}
    </PageHeader>

    <DataTable
        {table}
        emptyMessage="No users found."
        filterColumn="name"
        filterLabel="Search users"
        filterPlaceholder="Name or email"
        headClass={(id) => (id === "actions" ? "text-right" : "")}
        cellClass={(id) => (id === "name" ? "font-medium" : "")}
    >
        {#snippet header(header)}<FlexRender {header} />{/snippet}
        {#snippet cell(cell)}
            {@const user = cell.row.original}
            {#if cell.column.id === "actions"}
                <div class="flex justify-end gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger>
                            {#snippet child({ props })}
                                <Button
                                    variant="outline"
                                    {...props}
                                    disabled={user.groups.some(
                                        (group) => group.slug === "owner",
                                    )}>Action</Button
                                >
                            {/snippet}
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            {#if !user.groups.some((group) => group.slug === "owner") && can(permissions, "users.update")}
                                {#if !user.email_verified_at}
                                    <DropdownMenuItem
                                        onclick={() =>
                                            router.post(verifyEmail.url(user.id))}
                                        >Resend verification email</DropdownMenuItem
                                    >
                                {/if}
                                <DropdownMenuItem
                                    onclick={() => openDialog(user, "edit")}
                                    >Edit</DropdownMenuItem
                                >
                                <DropdownMenuItem
                                    onclick={() => openDialog(user, "reset")}
                                    >Reset</DropdownMenuItem
                                >
                                {#if user.frozen_at}
                                    <DropdownMenuItem
                                        onclick={() =>
                                            openDialog(user, "unfreeze")}
                                        >Unfreeze</DropdownMenuItem
                                    >
                                {:else if user.id !== page.props.auth.user.id}
                                    <DropdownMenuItem
                                        onclick={() =>
                                            openDialog(user, "freeze")}
                                        >Freeze</DropdownMenuItem
                                    >
                                {/if}
                            {/if}
                            <DropdownMenuSeparator />
                            {#if !user.groups.some((group) => group.slug === "owner") && can(permissions, "users.delete") && user.id !== page.props.auth.user.id}
                                <DropdownMenuItem
                                    variant="destructive"
                                    onclick={() => openDialog(user, "delete")}
                                    >Delete</DropdownMenuItem
                                >
                            {/if}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            {:else if cell.column.id === "security"}
                <div class="flex flex-col items-start gap-1">
                    <span class="text-sm"
                        >{user.latest_security_event
                            ? `${user.latest_security_event}${user.latest_security_at ? ` · ${new Date(user.latest_security_at).toLocaleString()}` : ""}`
                            : "No recorded events"}</span
                    >
                    {#if can(permissions, "audit.view")}<Link
                            class="text-sm underline"
                            href={`/admin/activity-logs?category=security&subject=user&subject_id=${user.id}`}
                            >Investigate</Link
                        >{/if}
                </div>
            {:else if cell.column.id === "status"}<div
                    class="flex flex-wrap gap-1"
                >
                    <StatusBadge
                        status={user.frozen_at ? "frozen" : "active"}
                    /><StatusBadge
                        status={user.email_verified_at ? "active" : "pending"}
                        label={user.email_verified_at
                            ? "Verified"
                            : "Unverified"}
                    />
                </div>
            {:else if cell.column.id === "created_at"}{new Date(
                    user.created_at,
                ).toLocaleDateString()}
            {:else}{cell.getValue()}{/if}
        {/snippet}
    </DataTable>

    <Dialog bind:open={editOpen}>
        <DialogContent
            escapeKeydownBehavior="ignore"
            interactOutsideBehavior="ignore"
            class="max-h-[90vh] overflow-hidden sm:max-w-xl"
        >
            <ScrollArea.Root viewportClass="max-h-[calc(90vh-2rem)]">
                {#if selectedUser}
                    {@const user = selectedUser}
                    <DialogHeader
                        ><DialogTitle>Edit {user.name}</DialogTitle
                        ><DialogDescription
                            >Update the user account and group assignments.</DialogDescription
                        ></DialogHeader
                    >
                    <Form
                        {...update.form(user.id)}
                        onSuccess={() => (editOpen = false)}
                        class="grid gap-3"
                    >
                        {#snippet children({ errors, processing })}
                            <FormField
                                id="edit-name"
                                name="name"
                                label="Name"
                                value={user.name}
                                required
                                error={errors.name}
                            />
                            <FormField
                                id="edit-email"
                                name="email"
                                label="Email"
                                type="email"
                                value={user.email}
                                required
                                readonly={!page.props.auth.user.groups.includes(
                                    "owner",
                                )}
                                description={!page.props.auth.user.groups.includes(
                                    "owner",
                                )
                                    ? "Only the Owner can change account email."
                                    : undefined}
                                error={errors.email}
                            />
                            {#if page.props.auth.user.groups.includes("owner")}<FormField
                                    id="edit-current-password"
                                    name="current_password"
                                    label="Current password (required to change email)"
                                    type="password"
                                    autocomplete="current-password"
                                    error={errors.current_password}
                                />{/if}
                            {#if can(permissions, "permissions.assign")}
                                <input
                                    type="hidden"
                                    name="groups_present"
                                    value="1"
                                />
                                <fieldset>
                                    <legend class="font-medium">Groups</legend>
                                    <div class="flex flex-wrap gap-3">
                                        {#each groups.filter((group) => group.slug !== "owner") as group}<label
                                                class="flex items-center gap-2"
                                                ><Checkbox
                                                    name="groups[]"
                                                    value={String(group.id)}
                                                    disabled={!group.assignable}
                                                    checked={user.groups.some(
                                                        (assigned) =>
                                                            assigned.id ===
                                                            group.id,
                                                    )}
                                                />
                                                {group.name}{!group.assignable
                                                    ? " (restricted)"
                                                    : ""}</label
                                            >{#if !group.assignable && user.groups.some((assigned) => assigned.id === group.id)}<input
                                                    type="hidden"
                                                    name="groups[]"
                                                    value={group.id}
                                                />{/if}{/each}
                                    </div>
                                </fieldset>
                                <InputError message={errors.groups} />
                            {/if}
                            <DialogFooter
                                ><DialogClose
                                    >{#snippet child({ props })}<Button
                                            {...props}
                                            variant="outline">Cancel</Button
                                        >{/snippet}</DialogClose
                                ><Button type="submit" disabled={processing}
                                    >Save</Button
                                ></DialogFooter
                            >
                        {/snippet}
                    </Form>
                {/if}
            </ScrollArea.Root>
        </DialogContent>
    </Dialog>

    <Dialog bind:open={resetOpen}>
        <DialogContent>
            {#if selectedUser}
                <DialogHeader
                    ><DialogTitle>Send password reset link?</DialogTitle
                    ><DialogDescription
                        >A reset link will be sent to {selectedUser.email}. The
                        current password stays valid until the user changes it.</DialogDescription
                    ></DialogHeader
                >
                <Form
                    {...passwordReset.form(selectedUser.id)}
                    onSuccess={() => (resetOpen = false)}
                >
                    {#snippet children({ errors, processing })}
                        <InputError message={errors.password_reset} />
                        <DialogFooter
                            ><DialogClose
                                >{#snippet child({ props })}<Button
                                        {...props}
                                        variant="outline">Cancel</Button
                                    >{/snippet}</DialogClose
                            ><Button type="submit" disabled={processing}
                                >Send reset link</Button
                            ></DialogFooter
                        >
                    {/snippet}
                </Form>
            {/if}
        </DialogContent>
    </Dialog>

    <Dialog bind:open={freezeOpen}>
        <DialogContent>
            {#if selectedUser}
                <DialogHeader
                    ><DialogTitle>Freeze {selectedUser.name}?</DialogTitle
                    ><DialogDescription
                        >The account will be signed out and blocked from signing
                        in until unfrozen.</DialogDescription
                    ></DialogHeader
                >
                <Form
                    {...freeze.form(selectedUser.id)}
                    onSuccess={() => (freezeOpen = false)}
                >
                    {#snippet children({ errors, processing })}
                        <InputError message={errors.groups} />
                        <DialogFooter
                            ><DialogClose
                                >{#snippet child({ props })}<Button
                                        {...props}
                                        variant="outline">Cancel</Button
                                    >{/snippet}</DialogClose
                            ><Button type="submit" disabled={processing}
                                >Freeze account</Button
                            ></DialogFooter
                        >
                    {/snippet}
                </Form>
            {/if}
        </DialogContent>
    </Dialog>

    <Dialog bind:open={unfreezeOpen}>
        <DialogContent>
            {#if selectedUser}
                <DialogHeader
                    ><DialogTitle>Unfreeze {selectedUser.name}?</DialogTitle
                    ><DialogDescription
                        >The account will be able to sign in again.</DialogDescription
                    ></DialogHeader
                >
                <Form
                    {...unfreeze.form(selectedUser.id)}
                    onSuccess={() => (unfreezeOpen = false)}
                >
                    {#snippet children({ processing })}
                        <DialogFooter
                            ><DialogClose
                                >{#snippet child({ props })}<Button
                                        {...props}
                                        variant="outline">Cancel</Button
                                    >{/snippet}</DialogClose
                            ><Button type="submit" disabled={processing}
                                >Unfreeze account</Button
                            ></DialogFooter
                        >
                    {/snippet}
                </Form>
            {/if}
        </DialogContent>
    </Dialog>

    <Dialog bind:open={deleteOpen}>
        <DialogContent>
            {#if selectedUser}
                <DialogHeader
                    ><DialogTitle>Delete {selectedUser.name}?</DialogTitle
                    ><DialogDescription
                        >This permanently deletes the user account.</DialogDescription
                    ></DialogHeader
                >
                <Form
                    {...destroy.form(selectedUser.id)}
                    onSuccess={() => (deleteOpen = false)}
                >
                    {#snippet children({ errors, processing })}
                        <InputError message={errors.groups} />
                        <DialogFooter
                            ><DialogClose
                                >{#snippet child({ props })}<Button
                                        {...props}
                                        variant="outline">Cancel</Button
                                    >{/snippet}</DialogClose
                            ><Button
                                type="submit"
                                variant="destructive"
                                disabled={processing}>Delete user</Button
                            ></DialogFooter
                        >
                    {/snippet}
                </Form>
            {/if}
        </DialogContent>
    </Dialog>
</div>
