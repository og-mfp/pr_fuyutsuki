<script lang="ts">
    import { Form, page } from '@inertiajs/svelte';
    import { columnFilteringFeature, columnVisibilityFeature, createFilteredRowModel, createPaginatedRowModel, createSortedRowModel, createTable, FlexRender, rowPaginationFeature, rowSortingFeature, tableFeatures, type ColumnDef } from '@tanstack/svelte-table';
    import AppHead from '@/components/AppHead.svelte';
    import InputError from '@/components/InputError.svelte';
    import { Button } from '@/components/ui/button';
    import { Checkbox } from '@/components/ui/checkbox';
    import DataTable from '@/components/shared/DataTable.svelte';
    import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import * as ScrollArea from '@/components/ui/scroll-area';
    import { can } from '@/lib/can';
    import { store, update, destroy, permissions as groupPermissions } from '@/routes/admin/groups';

    type Permission = { id: number; slug: string; name: string };
    type Group = { id: number; name: string; slug: string; description: string | null; permissions: Permission[]; users: { id: number; name: string; email: string }[] };
    let { groups, permissions }: { groups: Group[]; permissions: Permission[] } = $props();
    const abilities = $derived(page.props.auth.user.permissions);
    let createOpen = $state(false);
    const permissionDomains = $derived(Object.entries(Object.groupBy(permissions, (permission) => permission.slug.split('.')[0])));
    const features = tableFeatures({ columnFilteringFeature, filteredRowModel: createFilteredRowModel(), columnVisibilityFeature, rowSortingFeature, sortedRowModel: createSortedRowModel(), rowPaginationFeature, paginatedRowModel: createPaginatedRowModel() });
    const columns: ColumnDef<typeof features, Group>[] = [
        { accessorKey: 'name', header: 'Name', filterFn: (row, _id, value: string) => `${row.original.name} ${row.original.slug} ${row.original.description ?? ''}`.toLowerCase().includes(value.toLowerCase()) },
        { accessorKey: 'slug', header: 'Slug' },
        { accessorKey: 'description', header: 'Description' },
        { id: 'users', accessorFn: (group) => group.users.map((user) => user.name).join(', ') || 'None', header: 'Users' },
        { id: 'permissions', accessorFn: (group) => group.permissions.map((permission) => permission.name).join(', ') || 'None', header: 'Permissions' },
        { id: 'actions', header: 'Actions', enableSorting: false, enableHiding: false },
    ];
    const table = createTable({ features, columns, get data() { return groups; }, getRowId: (group) => String(group.id), initialState: { pagination: { pageIndex: 0, pageSize: 10 } } });
</script>

<AppHead title="Groups" />
<div class="space-y-6 p-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-semibold">Groups</h1>
        {#if can(abilities, 'groups.create')}
            <Dialog bind:open={createOpen}>
                <DialogTrigger>{#snippet child({ props })}<Button {...props}>Create group</Button>{/snippet}</DialogTrigger>
                <DialogContent>
                    <DialogTitle>Create group</DialogTitle>
                    <Form {...store.form()} resetOnSuccess onSuccess={() => (createOpen = false)} class="grid gap-3">
                        {#snippet children({ errors, processing })}
                            <Label for="new-name">Name</Label><Input id="new-name" name="name" required /><InputError message={errors.name} />
                            <Label for="new-slug">Slug</Label><Input id="new-slug" name="slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" required /><InputError message={errors.slug} />
                            <Label for="new-description">Description</Label><Input id="new-description" name="description" /><InputError message={errors.description} />
                            <Button type="submit" disabled={processing}>Create</Button>
                        {/snippet}
                    </Form>
                </DialogContent>
            </Dialog>
        {/if}
    </div>

    <div class="rounded-lg border">
        <DataTable {table} emptyMessage="No groups found." filterColumn="name" filterLabel="Search groups" filterPlaceholder="Name, slug, or description" headClass={(id) => id === 'actions' ? 'text-right' : ''} cellClass={(id) => id === 'name' ? 'font-medium' : id === 'description' ? 'max-w-64 truncate' : ['users', 'permissions'].includes(id) ? 'max-w-48 truncate' : ''} cellTitle={(cell) => ['description', 'users', 'permissions'].includes(cell.column.id) ? String(cell.getValue() ?? '') : undefined}>
            {#snippet header(header)}<FlexRender {header} />{/snippet}
            {#snippet cell(cell)}
                {@const group = cell.row.original}
                        {#if cell.column.id === 'actions'}<div class="flex justify-end gap-2">
                            {#if can(abilities, 'groups.update') && (group.slug !== 'super-admin' && group.slug !== 'admin' || page.props.auth.user.groups.includes('super-admin'))}
                                <Dialog>
                                    <DialogTrigger>{#snippet child({ props })}<Button {...props} variant="outline" size="sm">Edit</Button>{/snippet}</DialogTrigger>
                                    <DialogContent>
                                        <DialogTitle>Edit {group.name}</DialogTitle>
                                        <Form {...update.form(group.id)} class="grid gap-3">
                                            {#snippet children({ errors, processing })}
                                                <Label for="name-{group.id}">Name</Label><Input id="name-{group.id}" name="name" value={group.name} required /><InputError message={errors.name} />
                                                <Label for="slug-{group.id}">Slug</Label><Input id="slug-{group.id}" name="slug" value={group.slug} readonly={group.slug === 'super-admin'} required /><InputError message={errors.slug} />
                                                <Label for="description-{group.id}">Description</Label><Input id="description-{group.id}" name="description" value={group.description ?? ''} /><InputError message={errors.description} />
                                                <Button type="submit" disabled={processing}>Save</Button>
                                            {/snippet}
                                        </Form>
                                    </DialogContent>
                                </Dialog>
                            {/if}
                            {#if can(abilities, 'permissions.assign') && (group.slug !== 'super-admin' && group.slug !== 'admin' || page.props.auth.user.groups.includes('super-admin'))}
                                <Dialog>
                                    <DialogTrigger>{#snippet child({ props })}<Button {...props} variant="outline" size="sm">Permissions</Button>{/snippet}</DialogTrigger>
                                    <DialogContent class="max-h-[90vh] overflow-hidden sm:max-w-2xl">
                                        <ScrollArea.Root viewportClass="max-h-[calc(90vh-2rem)]">
                                        <DialogTitle>{group.name} permissions</DialogTitle>
                                        <Form {...groupPermissions.form(group.id)} class="space-y-3">
                                            {#snippet children({ errors, processing })}
                                                {#each permissionDomains as [domain, entries]}
                                                    <fieldset class="rounded border p-3"><legend class="font-medium capitalize">{domain}</legend><div class="grid gap-2 sm:grid-cols-2">
                                                        {#each entries ?? [] as permission}
                                                            <label class="flex items-center gap-2"><Checkbox name="permissions[]" value={String(permission.id)} disabled={!can(abilities, permission.slug)} checked={group.permissions.some((assigned) => assigned.id === permission.id)} /> {permission.name}{!can(abilities, permission.slug) ? ' (restricted)' : ''}</label>
                                                            {#if !can(abilities, permission.slug) && group.permissions.some((assigned) => assigned.id === permission.id)}
                                                                <input type="hidden" name="permissions[]" value={permission.id} />
                                                            {/if}
                                                        {/each}
                                                    </div></fieldset>
                                                {/each}
                                                <InputError message={errors.permissions} />
                                                <InputError message={errors.groups} />
                                                <Button type="submit" disabled={processing}>Save permissions</Button>
                                            {/snippet}
                                        </Form>
                                        </ScrollArea.Root>
                                    </DialogContent>
                                </Dialog>
                            {/if}
                            {#if can(abilities, 'groups.delete') && !['super-admin', 'admin', 'std-user'].includes(group.slug)}
                                <Dialog>
                                    <DialogTrigger>{#snippet child({ props })}<Button {...props} variant="destructive" size="sm">Delete</Button>{/snippet}</DialogTrigger>
                                    <DialogContent>
                                        <DialogTitle>Delete {group.name}?</DialogTitle>
                                        <DialogDescription>Users assigned to this group will lose its permissions.</DialogDescription>
                                        <Form {...destroy.form(group.id)}>{#snippet children({ errors, processing })}<InputError message={errors.groups} /><Button type="submit" variant="destructive" disabled={processing}>Delete group</Button>{/snippet}</Form>
                                    </DialogContent>
                                </Dialog>
                            {/if}
                        </div>
                        {:else if cell.column.id === 'slug'}<code>{group.slug}</code>
                        {:else}{cell.getValue() ?? '—'}{/if}
            {/snippet}
        </DataTable>
    </div>
</div>
