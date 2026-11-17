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
    import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
    import * as ScrollArea from "@/components/ui/scroll-area";
    import { can } from "@/lib/can";
    import { Spinner } from "@/components/ui/spinner";
    import groupRoles from "@/routes/admin/groups/roles";
    type Permission = { id: number; slug: string; name: string };
    type Role = { id: number; name: string; slug: string; permissions: Permission[] };
    let { group, permissions }: { group?: { id: number; name: string; slug: string; description: string | null; roles: Role[]; users?: { id: number; name: string }[] }; permissions?: Permission[] } = $props();
    type Member = { id: number; name: string };
    const features = tableFeatures({ columnFilteringFeature, filteredRowModel: createFilteredRowModel(), columnVisibilityFeature, rowSortingFeature, sortedRowModel: createSortedRowModel(), rowPaginationFeature, paginatedRowModel: createPaginatedRowModel() });
    const roleColumns: ColumnDef<typeof features, Role>[] = [
        { accessorKey: "name", header: "Name" },
        { accessorKey: "slug", header: "Slug" },
        { id: "permissions", accessorFn: (role) => role.permissions.map((permission) => permission.name).join(", ") || "None", header: "Permissions" },
        { id: "actions", header: "Actions", enableSorting: false, enableHiding: false },
    ];
    const userColumns: ColumnDef<typeof features, Member>[] = [{ accessorKey: "name", header: "Name" }];
    const rolesTable = createTable({ features, columns: roleColumns, get data() { return group?.roles ?? []; }, getRowId: (role) => String(role.id), initialState: { pagination: { pageIndex: 0, pageSize: 10 } } });
    const usersTable = createTable({ features, columns: userColumns, get data() { return group?.users ?? []; }, getRowId: (user) => String(user.id), initialState: { pagination: { pageIndex: 0, pageSize: 10 } } });
    const abilities = $derived(page.props.auth.user.permissions);
    const permissionDomains = $derived(Object.entries(Object.groupBy(permissions ?? [], (permission) => permission.slug.split(".")[0])));
</script>
<AppHead title={group ? `Group: ${group.name}` : "Group details"} />
{#if group && permissions}
<div class="space-y-6 p-4">
    <PageHeader title={group.name} description={group.description ?? undefined} />
                            <dl class="grid gap-2 text-sm sm:grid-cols-2">
                                <div><dt class="font-medium">Slug</dt><dd>{group.slug}</dd></div>
                                <div><dt class="font-medium">Description</dt><dd>{group.description || "—"}</dd></div>
                                <div><dt class="font-medium">Roles</dt><dd>{group.roles.length}</dd></div>
                                {#if group.users}<div><dt class="font-medium">Members</dt><dd>{group.users.length}</dd></div>{/if}
                            </dl>
    <Tabs.Root value="roles">
        <Tabs.List>
            <Tabs.Trigger value="roles">Roles</Tabs.Trigger>
            {#if group.users}<Tabs.Trigger value="users">Users</Tabs.Trigger>{/if}
        </Tabs.List>
        <Tabs.Content value="roles" class="flex flex-col gap-4">
                    {#if group.slug !== "owner" && can(abilities, "permissions.assign")}
                        <Dialog>
                            <DialogTrigger>{#snippet child({ props })}<Button {...props} variant="outline" size="sm">Add role</Button>{/snippet}</DialogTrigger>
                            <DialogContent>
                                <DialogTitle>Add role to {group.name}</DialogTitle>
                                <Form action={groupRoles.store(group.id).url} method="post" class="grid gap-3">
                                    {#snippet children({ errors, processing })}
                                        <FormField id="role-name-{group.id}" name="name" label="Name" required error={errors.name} />
                                        <FormField id="role-slug-{group.id}" name="slug" label="Slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" required error={errors.slug} />
                                        <FormField id="role-description-{group.id}" name="description" label="Description" error={errors.description} />
                                        <Button type="submit" disabled={processing}>Create role</Button>
                                    {/snippet}
                                </Form>
                            </DialogContent>
                        </Dialog>
                    {/if}
            <DataTable table={rolesTable} emptyMessage="No roles in this group." filterColumn="name" filterLabel="Search roles" filterPlaceholder="Role name">
                {#snippet header(header)}<FlexRender {header} />{/snippet}
                {#snippet cell(cell)}
                    {@const role = cell.row.original}
                    {#if cell.column.id === "actions"}
                        {#if group.slug !== "owner" && can(abilities, "permissions.assign")}

                            <Dialog>
                                <DialogTrigger>{#snippet child({ props })}<Button {...props} variant="outline" size="sm">{role.name}</Button>{/snippet}</DialogTrigger>
                                <DialogContent class="max-h-[90vh] overflow-hidden sm:max-w-2xl">
                                    <ScrollArea.Root viewportClass="max-h-[calc(90vh-2rem)]">
                                        <DialogTitle>{group.name} / {role.name} permissions</DialogTitle>
                                        <Form action={groupRoles.permissions({ group: group.id, role: role.id }).url} method="put" class="space-y-3">
                                            {#snippet children({ errors, processing })}
                                                {#each permissionDomains as [domain, entries]}
                                                    <fieldset class="rounded border p-3">
                                                        <legend class="font-medium capitalize">{domain}</legend>
                                                        <div class="grid gap-2 sm:grid-cols-2">
                                                            {#each entries ?? [] as permission}
                                                                <label class="flex items-center gap-2">
                                                                    <Checkbox name="permissions[]" value={String(permission.id)} disabled={!can(abilities, permission.slug)} checked={role.permissions.some((assigned) => assigned.id === permission.id)} />
                                                                    {permission.name}{!can(abilities, permission.slug) ? " (restricted)" : ""}
                                                                </label>
                                                                {#if !can(abilities, permission.slug) && role.permissions.some((assigned) => assigned.id === permission.id)}
                                                                    <input type="hidden" name="permissions[]" value={permission.id} />
                                                                {/if}
                                                            {/each}
                                                        </div>
                                                    </fieldset>
                                                {/each}
                                                <InputError message={errors.permissions} />
                                                <Button type="submit" disabled={processing}>Save role permissions</Button>
                                            {/snippet}
                                        </Form>
                                        {#if role.slug !== "default"}
                                            <Form action={groupRoles.destroy({ group: group.id, role: role.id }).url} method="delete" class="mt-3">
                                                {#snippet children({ errors, processing })}
                                                    <InputError message={errors.roles} />
                                                    <Button type="submit" variant="destructive" disabled={processing}>Delete role</Button>
                                                {/snippet}
                                            </Form>
                                        {/if}
                                    </ScrollArea.Root>
                                </DialogContent>
                            </Dialog>
                        {/if}
                    {:else}{cell.getValue() ?? "—"}{/if}
                {/snippet}
            </DataTable>
        </Tabs.Content>
        {#if group.users}
            <Tabs.Content value="users" class="flex flex-col gap-4">
                <DataTable table={usersTable} emptyMessage="No members in this group." filterColumn="name" filterLabel="Search users" filterPlaceholder="User name">
                    {#snippet header(header)}<FlexRender {header} />{/snippet}
                    {#snippet cell(cell)}{cell.getValue() ?? "—"}{/snippet}
                </DataTable>
            </Tabs.Content>
        {/if}
    </Tabs.Root>
</div>
{:else}
<div class="flex min-h-64 items-center justify-center p-4">
    <Spinner aria-label="Loading group details" class="size-7" />
</div>
{/if}
