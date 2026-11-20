<script module lang="ts">
    export const layout = {
        breadcrumbs: [
            { title: 'Groups', href: '/admin/groups' },
            { title: 'Group detail', href: '#group-details' },
        ],
    };
</script>

<script lang="ts">
    import { Form, page } from "@inertiajs/svelte";
    import { columnFilteringFeature, columnVisibilityFeature, createFilteredRowModel, createPaginatedRowModel, createSortedRowModel, createTable, FlexRender, rowPaginationFeature, rowSortingFeature, tableFeatures, type ColumnDef } from "@tanstack/svelte-table";
    import DataTable from "@/components/shared/DataTable.svelte";
    import * as Tabs from "@/components/ui/tabs";
    import AppHead from "@/components/AppHead.svelte";
    import PageHeader from "@/components/shared/PageHeader.svelte";
    import FormField from "@/components/shared/FormField.svelte";
    import InputError from "@/components/InputError.svelte";
    import { Button } from "@/components/ui/button";
    import { Checkbox } from "@/components/ui/checkbox";
    import * as Dialog from "@/components/ui/dialog";
    import * as Card from "@/components/ui/card";
    import * as Field from "@/components/ui/field";
    import { Badge } from "@/components/ui/badge";
    import groups from "@/routes/admin/groups";
    import { can } from "@/lib/can";
    import { Spinner } from "@/components/ui/spinner";
    import groupRoles from "@/routes/admin/groups/roles";
    type Permission = { id: number; slug: string; name: string };
    type Role = { id: number; name: string; slug: string; permissions: Permission[] };
    let { group, permissions }: { group?: { id: number; name: string; slug: string; description: string | null; roles: Role[]; users?: { id: number; name: string }[] }; permissions?: Permission[] } = $props();
    type Member = { id: number; name: string };
    const features = tableFeatures({ columnFilteringFeature, filteredRowModel: createFilteredRowModel(), columnVisibilityFeature, rowSortingFeature, sortedRowModel: createSortedRowModel(), rowPaginationFeature, paginatedRowModel: createPaginatedRowModel() });
    const roleColumns: ColumnDef<typeof features, Role>[] = [
        {
            accessorKey: "name",
            header: "Name",
            filterFn: (row, _id, value: string) => row.original.name.toLowerCase().includes(value.toLowerCase()),
        },
        { accessorKey: "slug", header: "Slug" },
        { id: "permissions", accessorFn: (role) => role.permissions.map((permission) => permission.name).join(", ") || "None", header: "Permissions" },
        { id: "actions", header: "Actions", enableSorting: false, enableHiding: false },
    ];
    const userColumns: ColumnDef<typeof features, Member>[] = [{
        accessorKey: "name",
        header: "Name",
        filterFn: (row, _id, value: string) => row.original.name.toLowerCase().includes(value.toLowerCase()),
    }];
    const rolesTable = createTable({ features, columns: roleColumns, get data() { return group?.roles ?? []; }, getRowId: (role) => String(role.id), initialState: { pagination: { pageIndex: 0, pageSize: 10 } } });
    const usersTable = createTable({ features, columns: userColumns, get data() { return group?.users ?? []; }, getRowId: (user) => String(user.id), initialState: { pagination: { pageIndex: 0, pageSize: 10 } } });
    const abilities = $derived(page.props.auth.user.permissions);
    const permissionDomains = $derived(Object.entries(Object.groupBy(permissions ?? [], (permission) => permission.slug.split(".")[0])));
</script>

<AppHead title={group ? `Group: ${group.name}` : "Group details"} />
<div id="group-details" class="flex min-w-0 flex-col gap-6 p-4 wrap-anywhere">
        <PageHeader title={group?.name ?? 'Group details'} description="Group details, roles, and membership." class="[&>div]:min-w-0 [&>div]:max-w-full">
            {#snippet actions()}
                <Button href={groups.index().url} variant="outline">Back to groups</Button>
            {/snippet}
        </PageHeader>
    {#if group && permissions}
        <Card.Root>
            <Card.Header>
                <Card.Title><h2>Group overview</h2></Card.Title>
                <Card.Description>Identity and assignment totals for this group.</Card.Description>
            </Card.Header>
            <Card.Content>
                <dl class="grid gap-4 text-sm sm:grid-cols-2 xl:grid-cols-4">
                    <div class="flex min-w-0 flex-col gap-1"><dt class="text-muted-foreground">Slug</dt><dd class="wrap-anywhere font-medium">{group.slug}</dd></div>
                    <div class="flex min-w-0 flex-col gap-1"><dt class="text-muted-foreground">Description</dt><dd class="wrap-anywhere">{group.description || "No description provided."}</dd></div>
                    <div class="flex flex-col gap-1"><dt class="text-muted-foreground">Roles</dt><dd>{group.roles.length}</dd></div>
                    {#if group.users}<div class="flex flex-col gap-1"><dt class="text-muted-foreground">Members</dt><dd>{group.users.length}</dd></div>{/if}
                </dl>
            </Card.Content>
            {#if group.slug === "owner"}
                <Card.Footer><p class="text-sm text-muted-foreground">Owner group roles and permissions are protected.</p></Card.Footer>
            {/if}
        </Card.Root>
        <Tabs.Root value="roles" class="min-w-0">
            <Tabs.List aria-label="Group details">
                <Tabs.Trigger value="roles">Roles</Tabs.Trigger>
                {#if group.users}<Tabs.Trigger value="users">Members</Tabs.Trigger>{/if}
            </Tabs.List>
            <Tabs.Content value="roles" class="min-w-0">
                <Card.Root class="min-w-0">
                    <Card.Header>
                        <Card.Title><h2>Roles</h2></Card.Title>
                        <Card.Description>Review the permissions granted by each role in this group.</Card.Description>
                    </Card.Header>
                    <Card.Content class="flex min-w-0 flex-col gap-4">
                        {#if group.slug !== "owner" && can(abilities, "permissions.assign")}
                            <div class="flex justify-end">
                                <Dialog.Root>
                                    <Dialog.Trigger>{#snippet child({ props })}<Button {...props} variant="outline" size="sm">Add role</Button>{/snippet}</Dialog.Trigger>
                                    <Dialog.Content>
                                        <Dialog.Header>
                                            <Dialog.Title>Add role to {group.name}</Dialog.Title>
                                            <Dialog.Description>Create a role for this group, then configure its permissions.</Dialog.Description>
                                        </Dialog.Header>
                                        <Form action={groupRoles.store(group.id).url} method="post" class="flex flex-col gap-4">
                                            {#snippet children({ errors, processing })}
                                                <Field.Group>
                                                    <FormField id="role-name-{group.id}" name="name" label="Name" required error={errors.name} />
                                                    <FormField id="role-slug-{group.id}" name="slug" label="Slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" required error={errors.slug} />
                                                    <FormField id="role-description-{group.id}" name="description" label="Description" error={errors.description} />
                                                </Field.Group>
                                                <Dialog.Footer>
                                                    <Button type="submit" disabled={processing}>{#if processing}<Spinner data-icon="inline-start" />{/if}Create role</Button>
                                                </Dialog.Footer>
                                            {/snippet}
                                        </Form>
                                    </Dialog.Content>
                                </Dialog.Root>
                            </div>
                        {/if}
                        <DataTable table={rolesTable} emptyMessage="No roles in this group." filterColumn="name" filterLabel="Search roles" filterPlaceholder="Role name">
                            {#snippet header(header)}<FlexRender {header} />{/snippet}
                            {#snippet cell(cell)}
                                {@const role = cell.row.original}
                                {#if cell.column.id === "actions"}
                                    {#if group.slug !== "owner" && can(abilities, "permissions.assign")}
                                        <Dialog.Root>
                                            <Dialog.Trigger>{#snippet child({ props })}<Button {...props} variant="outline" size="sm" aria-label={`Edit permissions for ${role.name}`}>Edit permissions</Button>{/snippet}</Dialog.Trigger>
                                            <Dialog.Content class="sm:max-w-2xl">
                                                <Dialog.Header>
                                                    <Dialog.Title>{group.name} / {role.name} permissions</Dialog.Title>
                                                    <Dialog.Description>Select the permissions granted by this role. Restricted assignments are preserved and cannot be changed here.</Dialog.Description>
                                                </Dialog.Header>
                                                <Form action={groupRoles.permissions({ group: group.id, role: role.id }).url} method="put" class="flex flex-col gap-4">
                                                    {#snippet children({ errors, processing })}
                                                        <Field.Group>
                                                            {#each permissionDomains as [domain, entries]}
                                                                <Field.Set class="rounded-lg border p-3">
                                                                    <Field.Legend class="capitalize">{domain}</Field.Legend>
                                                                    <div class="grid gap-3 sm:grid-cols-2">
                                                                        {#each entries ?? [] as permission}
                                                                            <label class="flex min-w-0 items-start gap-2 text-sm">
                                                                                <Checkbox name="permissions[]" value={String(permission.id)} disabled={!can(abilities, permission.slug)} checked={role.permissions.some((assigned) => assigned.id === permission.id)} />
                                                                                <span class="wrap-anywhere">{permission.name}{!can(abilities, permission.slug) ? " (restricted)" : ""}</span>
                                                                            </label>
                                                                            {#if !can(abilities, permission.slug) && role.permissions.some((assigned) => assigned.id === permission.id)}
                                                                                <input type="hidden" name="permissions[]" value={permission.id} />
                                                                            {/if}
                                                                        {/each}
                                                                    </div>
                                                                </Field.Set>
                                                            {/each}
                                                        </Field.Group>
                                                        <InputError message={errors.permissions} />
                                                        <Dialog.Footer>
                                                            <Button type="submit" disabled={processing}>{#if processing}<Spinner data-icon="inline-start" />{/if}Save role permissions</Button>
                                                        </Dialog.Footer>
                                                    {/snippet}
                                                </Form>
                                                {#if role.slug !== "default"}
                                                    <Form action={groupRoles.destroy({ group: group.id, role: role.id }).url} method="delete" class="flex flex-col gap-3 border-t pt-4">
                                                        {#snippet children({ errors, processing })}
                                                            <InputError message={errors.roles} />
                                                            <Dialog.Footer>
                                                                <Button type="submit" variant="destructive" disabled={processing}>{#if processing}<Spinner data-icon="inline-start" />{/if}Delete role</Button>
                                                            </Dialog.Footer>
                                                        {/snippet}
                                                    </Form>
                                                {/if}
                                            </Dialog.Content>
                                        </Dialog.Root>
                                    {/if}
                                {:else if cell.column.id === "slug"}
                                    <Badge variant="secondary">{role.slug}</Badge>
                                {:else}<span class="wrap-anywhere">{cell.getValue() ?? "—"}</span>{/if}
                            {/snippet}
                        </DataTable>
                    </Card.Content>
                </Card.Root>
            </Tabs.Content>
            {#if group.users}
                <Tabs.Content value="users" class="min-w-0">
                    <Card.Root class="min-w-0">
                        <Card.Header>
                            <Card.Title><h2>Members</h2></Card.Title>
                            <Card.Description>Users who belong to this group.</Card.Description>
                        </Card.Header>
                        <Card.Content class="min-w-0">
                            <DataTable table={usersTable} emptyMessage="No members in this group." filterColumn="name" filterLabel="Search members" filterPlaceholder="Member name">
                                {#snippet header(header)}<FlexRender {header} />{/snippet}
                                {#snippet cell(cell)}<span class="wrap-anywhere">{cell.getValue() ?? "—"}</span>{/snippet}
                            </DataTable>
                        </Card.Content>
                    </Card.Root>
                </Tabs.Content>
            {/if}
        </Tabs.Root>
    {:else}
        <div role="status" class="flex min-h-64 items-center justify-center gap-2">
            <Spinner aria-hidden="true" />
            <span>Loading group details</span>
        </div>
    {/if}
</div>
