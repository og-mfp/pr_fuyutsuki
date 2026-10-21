<script module lang="ts">
    export const layout = {
        breadcrumbs: [
            { title: 'Dashboard', href: '/dashboard' },
            { title: 'Administration', href: '/admin' },
            { title: 'Groups', href: '/admin/groups' },
        ],
    };
</script><script lang="ts">
    import { Form, page } from '@inertiajs/svelte';
    import { createTable, FlexRender, type ColumnDef } from '@tanstack/svelte-table';
    import { clientTableFeatures } from '@/lib/table-features';
    import AppHead from '@/components/AppHead.svelte';
    import * as Field from '@/components/ui/field';
    import FormField from '@/components/shared/FormField.svelte';
    import { Button } from '@/components/ui/button';
    import { Checkbox } from '@/components/ui/checkbox';
    import DataTable from '@/components/shared/DataTable.svelte';
    import DataTablePagination from '@/components/shared/DataTablePagination.svelte';
    import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
    import { Input } from '@/components/ui/input';
    import * as ScrollArea from '@/components/ui/scroll-area';
    import { can } from '@/lib/can';
    import { store, update, destroy, permissions as groupPermissions } from '@/routes/admin/groups';

    type Permission = { id: number; slug: string; name: string };
    type Group = { id: number; name: string; slug: string; description: string | null; permissions: Permission[]; users: { id: number; name: string; email: string }[] };
    let { groups, permissions }: { groups: Group[]; permissions: Permission[] } = $props();
    const abilities = $derived(page.props.auth.user.permissions);
    let createOpen = $state(false);
    const permissionDomains = $derived(Object.entries(Object.groupBy(permissions, (permission) => permission.slug.split('.')[0])));
    const features = clientTableFeatures();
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
                            <FormField id="new-name" label="Name" error={errors.name}>{#snippet control(field)}<Input {...field} name="name" required />{/snippet}</FormField>
                            <FormField id="new-slug" label="Slug" error={errors.slug}>{#snippet control(field)}<Input {...field} name="slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" required />{/snippet}</FormField>
                            <FormField id="new-description" label="Description" error={errors.description}>{#snippet control(field)}<Input {...field} name="description" />{/snippet}</FormField>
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
                                                <FormField id="name-{group.id}" label="Name" error={errors.name}>{#snippet control(field)}<Input {...field} name="name" value={group.name} required />{/snippet}</FormField>
                                                <FormField id="slug-{group.id}" label="Slug" error={errors.slug}>{#snippet control(field)}<Input {...field} name="slug" value={group.slug} readonly={group.slug === 'super-admin'} required />{/snippet}</FormField>
                                                <FormField id="description-{group.id}" label="Description" error={errors.description}>{#snippet control(field)}<Input {...field} name="description" value={group.description ?? ''} />{/snippet}</FormField>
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
                                                {#if errors.permissions}<Field.Error>{errors.permissions}</Field.Error>{/if}
                                                {#if errors.groups}<Field.Error>{errors.groups}</Field.Error>{/if}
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
                                        <Form {...destroy.form(group.id)}>{#snippet children({ errors, processing })}{#if errors.groups}<Field.Error>{errors.groups}</Field.Error>{/if}<Button type="submit" variant="destructive" disabled={processing}>Delete group</Button>{/snippet}</Form>
                                    </DialogContent>
                                </Dialog>
                            {/if}
                        </div>
                        {:else if cell.column.id === 'slug'}<code>{group.slug}</code>
                        {:else}{cell.getValue() ?? '—'}{/if}
            {/snippet}
        </DataTable>
    <DataTablePagination {table} pageIndex={table.atoms.pagination.get().pageIndex} />
    </div>
</div>
