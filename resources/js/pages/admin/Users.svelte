<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "Users", href: "/admin/users" }] };


    import { dashboard } from "@/routes";


</script>

<script lang="ts">
import { Form, Link, page, router } from "@inertiajs/svelte";
    import {
        columnFilteringFeature,
        columnVisibilityFeature,
        createTable,
        FlexRender,
        tableFeatures,
        type ColumnDef,
    } from "@tanstack/svelte-table";
    import AppHead from "@/components/AppHead.svelte";
    import InputError from "@/components/InputError.svelte";
    import PasswordInput from "@/components/PasswordInput.svelte";
    import { Button, buttonVariants } from "@/components/ui/button";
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
    import * as Select from "@/components/ui/select";
    import * as ScrollArea from "@/components/ui/scroll-area";
    import { can } from "@/lib/can";
    import { Spinner } from "@/components/ui/spinner";
    import {
        index as usersIndex,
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
        filters,
    }: {
        users?: { data: User[]; current_page: number; last_page: number; per_page: number; total: number };
        groups?: Group[];
        passwordRules?: string;
        filters: { search: string; group_id: number | string; frozen: string; verification: string; sort: string; direction: "asc" | "desc"; per_page: number };
    } = $props();
    const permissions = $derived(page.props.auth.user.permissions);
    let createOpen = $state(false);
    let selectedUser = $state<User | null>(null);
    let editOpen = $state(false);
    let resetOpen = $state(false);
    let freezeOpen = $state(false);
    let unfreezeOpen = $state(false);
    let deleteOpen = $state(false);
    let groupFilter = $state("all");
    let frozenFilter = $state("all");
    let verificationFilter = $state("all");
    $effect(() => {
        groupFilter = filters.group_id ? String(filters.group_id) : "all";
        frozenFilter = filters.frozen || "all";
        verificationFilter = filters.verification || "all";
    });
    function visit(changes: Record<string, string | number>, keepPage = false) {
        const query = {
            search: filters.search,
            group_id: filters.group_id,
            frozen: filters.frozen,
            verification: filters.verification,
            sort: filters.sort,
            direction: filters.direction,
            per_page: filters.per_page,
            ...(!keepPage ? { page: 1 } : {}),
            ...changes,
        };
        router.get(usersIndex.url(), Object.fromEntries(Object.entries(query).filter(([, value]) => value !== '' && value !== 'all')) as Record<string, string | number>, {
            replace: true,
            preserveState: true,
            preserveScroll: true,
        });
    }
    const features = tableFeatures({
        columnFilteringFeature,
        columnVisibilityFeature,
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
            enableHiding: false,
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
        get data() { return users?.data ?? []; },
        getRowId: (user) => String(user.id),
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
{#if users && groups && passwordRules !== undefined}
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
        activeFilterCount={[filters.group_id, filters.frozen !== "all" ? filters.frozen : "", filters.verification !== "all" ? filters.verification : ""].filter(Boolean).length}
        server={{
            currentPage: users.current_page,
            lastPage: users.last_page,
            perPage: users.per_page,
            total: users.total,
            search: filters.search,
            sort: filters.sort,
            direction: filters.direction,
            sortableColumns: ["name", "email", "created_at"],
            onSearch: (search) => visit({ search }),
            onPageChange: (page) => visit({ page }, true),
            onPerPageChange: (per_page) => visit({ per_page }),
            onSort: (sort) => visit({ sort, direction: filters.sort === sort && filters.direction === "asc" ? "desc" : "asc" }),
        }}
        headClass={(id) => (id === "actions" ? "text-right" : "")}
        cellClass={(id) => (id === "name" ? "font-medium" : "")}
    >
        {#snippet filterControls()}
            <div class="grid gap-4">
                <div class="grid gap-3">
                <div class="grid gap-1"><div class="flex items-center justify-between"><Label for="user-group-filter">Group</Label>{#if filters.group_id}<span class="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">Active</span>{/if}</div>
                    <Select.Root type="single" items={[{ value: "all", label: "All groups" }, ...groups.map((group) => ({ value: String(group.id), label: group.name }))]} bind:value={groupFilter}>
                        <Select.Trigger id="user-group-filter" class="w-full"><Select.Value /></Select.Trigger><Select.Content><Select.Group><Select.Item value="all">All groups</Select.Item>{#each groups as group (group.id)}<Select.Item value={String(group.id)} label={group.name}>{group.name}</Select.Item>{/each}</Select.Group></Select.Content>
                    </Select.Root>
                </div>
                <div class="grid gap-1"><div class="flex items-center justify-between"><Label for="user-frozen-filter">Account status</Label>{#if filters.frozen && filters.frozen !== "all"}<span class="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">Active</span>{/if}</div>
                    <Select.Root type="single" items={[{ value: "all", label: "All" }, { value: "active", label: "Active" }, { value: "frozen", label: "Frozen" }]} bind:value={frozenFilter}>
                        <Select.Trigger id="user-frozen-filter" class="w-full"><Select.Value /></Select.Trigger><Select.Content><Select.Group><Select.Item value="all">All</Select.Item><Select.Item value="active">Active</Select.Item><Select.Item value="frozen">Frozen</Select.Item></Select.Group></Select.Content>
                    </Select.Root>
                </div>
                <div class="grid gap-1"><div class="flex items-center justify-between"><Label for="user-verification-filter">Verification</Label>{#if filters.verification && filters.verification !== "all"}<span class="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">Active</span>{/if}</div>
                    <Select.Root type="single" items={[{ value: "all", label: "All" }, { value: "verified", label: "Verified" }, { value: "unverified", label: "Unverified" }]} bind:value={verificationFilter}>
                        <Select.Trigger id="user-verification-filter" class="w-full"><Select.Value /></Select.Trigger><Select.Content><Select.Group><Select.Item value="all">All</Select.Item><Select.Item value="verified">Verified</Select.Item><Select.Item value="unverified">Unverified</Select.Item></Select.Group></Select.Content>
                    </Select.Root>
                </div>
                </div>
                <div class="grid gap-2">
                    <div class="grid min-w-0">
                        <Button onclick={() => visit({ group_id: groupFilter === "all" ? "" : groupFilter, frozen: frozenFilter, verification: verificationFilter })}>Apply filters</Button>
                    </div>
                    <div class="grid min-w-0">
                        <Button variant="outline" onclick={() => { groupFilter = "all"; frozenFilter = "all"; verificationFilter = "all"; visit({ group_id: "", frozen: "all", verification: "all" }); }}>Reset</Button>
                    </div>
                </div>
            </div>
        {/snippet}
        {#snippet header(header)}<FlexRender {header} />{/snippet}
        {#snippet cell(cell)}
            {@const user = cell.row.original}
            {#if cell.column.id === "actions"}
                <div class="flex justify-end gap-2">
                    <Link href={`/admin/users/${user.id}`} class={buttonVariants({ variant: "outline", size: "sm" })}>Details</Link>
                    {#if !user.groups.some((group) => group.slug === "owner") && (can(permissions, "users.update") || (can(permissions, "users.delete") && user.id !== page.props.auth.user.id))}
                    <DropdownMenu>
                        <DropdownMenuTrigger>
                            {#snippet child({ props })}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    {...props}>Actions</Button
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
                            {#if can(permissions, "users.update") && can(permissions, "users.delete") && user.id !== page.props.auth.user.id}<DropdownMenuSeparator />{/if}
                            {#if !user.groups.some((group) => group.slug === "owner") && can(permissions, "users.delete") && user.id !== page.props.auth.user.id}
                                <DropdownMenuItem
                                    variant="destructive"
                                    onclick={() => openDialog(user, "delete")}
                                    >Delete</DropdownMenuItem
                                >
                            {/if}
                        </DropdownMenuContent>
                    </DropdownMenu>
                    {/if}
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
{:else}
<div class="flex min-h-64 items-center justify-center p-4">
    <Spinner aria-label="Loading users" class="size-7" />
</div>
{/if}
