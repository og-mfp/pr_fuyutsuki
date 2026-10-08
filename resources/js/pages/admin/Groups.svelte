<script lang="ts">
    import { Form, page } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import InputError from '@/components/InputError.svelte';
    import { Button } from '@/components/ui/button';
    import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import * as Table from '@/components/ui/table';
    import { can } from '@/lib/can';
    import { store, update, destroy, permissions as groupPermissions } from '@/routes/admin/groups';

    type Permission = { id: number; slug: string; name: string };
    type Group = { id: number; name: string; slug: string; description: string | null; permissions: Permission[]; users: { id: number; name: string; email: string }[] };
    let { groups, permissions }: { groups: Group[]; permissions: Permission[] } = $props();
    const abilities = $derived(page.props.auth.user.permissions);
    let query = $state('');
    let pageNumber = $state(1);
    let createOpen = $state(false);
    const filtered = $derived(groups.filter((group) => `${group.name} ${group.slug} ${group.description ?? ''}`.toLowerCase().includes(query.toLowerCase())));
    const currentPage = $derived(Math.min(pageNumber, Math.max(1, Math.ceil(filtered.length / 10))));
    const visible = $derived(filtered.slice((currentPage - 1) * 10, currentPage * 10));
    const permissionDomains = $derived(Object.entries(Object.groupBy(permissions, (permission) => permission.slug.split('.')[0])));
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

    <div class="max-w-sm space-y-1"><Label for="group-search">Search groups</Label><Input id="group-search" bind:value={query} oninput={() => (pageNumber = 1)} placeholder="Name, slug, or description" /></div>
    <div class="rounded-lg border">
        <Table.Root>
            <Table.Header><Table.Row>
                <Table.Head>Name</Table.Head><Table.Head>Slug</Table.Head><Table.Head>Description</Table.Head>
                <Table.Head>Users</Table.Head><Table.Head>Permissions</Table.Head><Table.Head class="text-right">Actions</Table.Head>
            </Table.Row></Table.Header>
            <Table.Body>
                {#each visible as group (group.id)}
                    <Table.Row>
                        <Table.Cell class="font-medium">{group.name}</Table.Cell>
                        <Table.Cell><code>{group.slug}</code></Table.Cell>
                        <Table.Cell class="max-w-64 truncate" title={group.description ?? ''}>{group.description ?? '—'}</Table.Cell>
                        <Table.Cell class="max-w-48 truncate" title={group.users.map((user) => user.name).join(', ')}>{group.users.map((user) => user.name).join(', ') || 'None'}</Table.Cell>
                        <Table.Cell class="max-w-48 truncate" title={group.permissions.map((permission) => permission.name).join(', ')}>{group.permissions.map((permission) => permission.name).join(', ') || 'None'}</Table.Cell>
                        <Table.Cell><div class="flex justify-end gap-2">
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
                                    <DialogContent class="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                                        <DialogTitle>{group.name} permissions</DialogTitle>
                                        <Form {...groupPermissions.form(group.id)} class="space-y-3">
                                            {#snippet children({ errors, processing })}
                                                {#each permissionDomains as [domain, entries]}
                                                    <fieldset class="rounded border p-3"><legend class="font-medium capitalize">{domain}</legend><div class="grid gap-2 sm:grid-cols-2">
                                                        {#each entries ?? [] as permission}
                                                            <label class="flex gap-2"><input type="checkbox" name="permissions[]" value={permission.id} disabled={!can(abilities, permission.slug)} checked={group.permissions.some((assigned) => assigned.id === permission.id)} /> {permission.name}{!can(abilities, permission.slug) ? ' (restricted)' : ''}</label>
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
                        </div></Table.Cell>
                    </Table.Row>
                {:else}
                    <Table.Row><Table.Cell colspan={6} class="py-8 text-center text-muted-foreground">No groups found.</Table.Cell></Table.Row>
                {/each}
            </Table.Body>
        </Table.Root>
    </div>
    <div class="flex items-center justify-between text-sm">
        <p>{filtered.length} group{filtered.length === 1 ? '' : 's'} · Page {currentPage} of {Math.max(1, Math.ceil(filtered.length / 10))}</p>
        <div class="flex gap-2"><Button variant="outline" size="sm" disabled={currentPage === 1} onclick={() => (pageNumber = currentPage - 1)}>Previous</Button><Button variant="outline" size="sm" disabled={currentPage * 10 >= filtered.length} onclick={() => (pageNumber = currentPage + 1)}>Next</Button></div>
    </div>
</div>
