<script module lang="ts">
    import { dashboard } from '@/routes';

    export const layout = {
        breadcrumbs: [
            {
                title: 'Aaa'
            }
        ]
    }
</script>

<script lang="ts">
    import { Form, Link, page } from '@inertiajs/svelte';
    import { columnVisibilityFeature, createTable, FlexRender, tableFeatures, type ColumnDef } from '@tanstack/svelte-table';
    import AppHead from '@/components/AppHead.svelte';
    import InputError from '@/components/InputError.svelte';
    import PasswordInput from '@/components/PasswordInput.svelte';
    import { Button } from '@/components/ui/button';
    import { Checkbox } from '@/components/ui/checkbox';
    import { DataTable } from '@/components/ui/data-table';
    import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import { can } from '@/lib/can';
    import { index, store, update, destroy, passwordReset, freeze, unfreeze } from '@/routes/admin/users';
    import { Title } from '@/components/ui/sheet';

    type Group = { id: number; name: string; slug?: string; assignable?: boolean };
    type User = { id: number; name: string; email: string; email_verified_at: string | null; frozen_at: string | null; created_at: string; groups: Group[] };
    let { users, groups, passwordRules, search }: {
        users: { data: User[]; prev_page_url: string | null; next_page_url: string | null; total: number };
        groups: Group[];
        passwordRules: string;
        search: string;
    } = $props();
    const permissions = $derived(page.props.auth.user.permissions);
    let createOpen = $state(false);
    let selectedUser = $state<User | null>(null);
    let editOpen = $state(false);
    let resetOpen = $state(false);
    let freezeOpen = $state(false);
    let deleteOpen = $state(false);
    const features = tableFeatures({ columnVisibilityFeature });
    const columns: ColumnDef<typeof features, User>[] = [
        { accessorKey: 'name', header: 'Name' },
        { accessorKey: 'email', header: 'Email' },
        { id: 'groups', accessorFn: (user) => user.groups.map((group) => group.name).join(', ') || 'None', header: 'Groups' },
        { id: 'status', header: 'Status' },
        { accessorKey: 'created_at', header: 'Created' },
        { id: 'actions', header: 'Actions' },
    ];
    const table = createTable({ features, columns, get data() { return users.data; }, getRowId: (user) => String(user.id) });
    function openDialog(user: User, dialog: 'edit' | 'reset' | 'freeze' | 'delete') {
        selectedUser = user;
        if (dialog === 'edit') editOpen = true;
        if (dialog === 'reset') resetOpen = true;
        if (dialog === 'freeze') freezeOpen = true;
        if (dialog === 'delete') deleteOpen = true;
    }
</script>

<AppHead title="Users" />
<div class="space-y-6 p-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-semibold">Users</h1>
        {#if can(permissions, 'users.create')}
            <Dialog bind:open={createOpen}>
                <DialogTrigger>{#snippet child({ props })}<Button {...props}>Create user</Button>{/snippet}</DialogTrigger>
                <DialogContent static class="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                    <DialogHeader><DialogTitle>Create user</DialogTitle><DialogDescription>Add a user and optionally assign their initial groups.</DialogDescription></DialogHeader>
                    <Form {...store.form()} resetOnSuccess onSuccess={() => (createOpen = false)} class="grid gap-3">
                        {#snippet children({ errors, processing })}
                            <Label for="new-name">Name</Label><Input id="new-name" name="name" required /><InputError message={errors.name} />
                            <Label for="new-email">Email</Label><Input id="new-email" name="email" type="email" required /><InputError message={errors.email} />
                            <Label for="new-password">Password</Label><PasswordInput id="new-password" name="password" passwordrules={passwordRules} required /><InputError message={errors.password} />
                            <Label for="new-confirmation">Confirm password</Label><PasswordInput id="new-confirmation" name="password_confirmation" passwordrules={passwordRules} required />
                            {#if can(permissions, 'permissions.assign')}
                                <fieldset><legend class="font-medium">Groups</legend><div class="flex flex-wrap gap-3">{#each groups.filter((group) => group.assignable) as group}<label class="flex items-center gap-2"><Checkbox name="groups[]" value={String(group.id)} /> {group.name}</label>{/each}</div></fieldset>
                            {/if}
                            <InputError message={errors.groups} />
                            <DialogFooter><DialogClose>{#snippet child({ props })}<Button {...props} variant="outline">Cancel</Button>{/snippet}</DialogClose><Button type="submit" disabled={processing}>Create</Button></DialogFooter>
                        {/snippet}
                    </Form>
                </DialogContent>
            </Dialog>
        {/if}
    </div>

    <form action={index().url} method="get" class="flex flex-wrap items-end gap-2" role="search">
        <div class="grid gap-1"><Label for="user-search">Search users</Label><Input id="user-search" name="search" value={search} placeholder="Name or email" /></div>
        <Button type="submit" variant="outline">Search</Button>
        {#if search}<Link href={index()} class="text-sm underline">Clear</Link>{/if}
    </form>

    <div class="rounded-lg border">
        <DataTable {table} emptyMessage="No users found." headClass={(id) => id === 'actions' ? 'text-right' : ''} cellClass={(id) => id === 'name' ? 'font-medium' : ''}>
            {#snippet header(header)}<FlexRender {header} />{/snippet}
            {#snippet cell(cell)}
                {@const user = cell.row.original}
                        {#if cell.column.id === 'actions'}<div class="flex justify-end gap-2">
                            {#if can(permissions, 'users.update') && (!user.groups.some((group) => group.slug === 'super-admin') || page.props.auth.user.groups.includes('super-admin'))}
                                <Button variant="outline" size="sm" onclick={() => openDialog(user, 'edit')}>Edit</Button>
                                <Button variant="outline" size="sm" onclick={() => openDialog(user, 'reset')}>Reset password</Button>
                                {#if user.frozen_at}
                                    <Form {...unfreeze.form(user.id)}>{#snippet children({ processing })}<Button type="submit" variant="outline" size="sm" disabled={processing}>Unfreeze</Button>{/snippet}</Form>
                                {:else if user.id !== page.props.auth.user.id}
                                    <Button variant="outline" size="sm" onclick={() => openDialog(user, 'freeze')}>Freeze</Button>
                                {/if}
                            {/if}
                            {#if can(permissions, 'users.delete') && (!user.groups.some((group) => group.slug === 'super-admin') || page.props.auth.user.groups.includes('super-admin')) && user.id !== page.props.auth.user.id}
                                <Button variant="destructive" size="sm" onclick={() => openDialog(user, 'delete')}>Delete</Button>
                            {/if}
                        </div>
                        {:else if cell.column.id === 'status'}{user.frozen_at ? 'Frozen' : 'Active'} · {user.email_verified_at ? 'Verified' : 'Unverified'}
                        {:else if cell.column.id === 'created_at'}{new Date(user.created_at).toLocaleDateString()}
                        {:else}{cell.getValue()}{/if}
            {/snippet}
        </DataTable>
    </div>

    <Dialog bind:open={editOpen}>
        <DialogContent static class="max-h-[90vh] overflow-y-auto sm:max-w-xl">
            {#if selectedUser}
                {@const user = selectedUser}
                <DialogHeader><DialogTitle>Edit {user.name}</DialogTitle><DialogDescription>Update the user account and group assignments.</DialogDescription></DialogHeader>
                <Form {...update.form(user.id)} onSuccess={() => (editOpen = false)} class="grid gap-3">
                    {#snippet children({ errors, processing })}
                        <Label for="edit-name">Name</Label><Input id="edit-name" name="name" value={user.name} required /><InputError message={errors.name} />
                        <Label for="edit-email">Email</Label><Input id="edit-email" name="email" type="email" value={user.email} required /><InputError message={errors.email} />
                        {#if can(permissions, 'permissions.assign')}
                            <input type="hidden" name="groups_present" value="1" />
                            <fieldset><legend class="font-medium">Groups</legend><div class="flex flex-wrap gap-3">{#each groups as group}<label class="flex items-center gap-2"><Checkbox name="groups[]" value={String(group.id)} disabled={!group.assignable} checked={user.groups.some((assigned) => assigned.id === group.id)} /> {group.name}{!group.assignable ? ' (restricted)' : ''}</label>{#if !group.assignable && user.groups.some((assigned) => assigned.id === group.id)}<input type="hidden" name="groups[]" value={group.id} />{/if}{/each}</div></fieldset>
                            <InputError message={errors.groups} />
                        {/if}
                        <DialogFooter><DialogClose>{#snippet child({ props })}<Button {...props} variant="outline">Cancel</Button>{/snippet}</DialogClose><Button type="submit" disabled={processing}>Save</Button></DialogFooter>
                    {/snippet}
                </Form>
            {/if}
        </DialogContent>
    </Dialog>

    <Dialog bind:open={resetOpen}>
        <DialogContent>
            {#if selectedUser}
                <DialogHeader><DialogTitle>Send password reset link?</DialogTitle><DialogDescription>A reset link will be sent to {selectedUser.email}. The current password stays valid until the user changes it.</DialogDescription></DialogHeader>
                <Form {...passwordReset.form(selectedUser.id)} onSuccess={() => (resetOpen = false)}>
                    {#snippet children({ errors, processing })}
                        <InputError message={errors.password_reset} />
                        <DialogFooter><DialogClose>{#snippet child({ props })}<Button {...props} variant="outline">Cancel</Button>{/snippet}</DialogClose><Button type="submit" disabled={processing}>Send reset link</Button></DialogFooter>
                    {/snippet}
                </Form>
            {/if}
        </DialogContent>
    </Dialog>

    <Dialog bind:open={freezeOpen}>
        <DialogContent>
            {#if selectedUser}
                <DialogHeader><DialogTitle>Freeze {selectedUser.name}?</DialogTitle><DialogDescription>The account will be signed out and blocked from signing in until unfrozen.</DialogDescription></DialogHeader>
                <Form {...freeze.form(selectedUser.id)} onSuccess={() => (freezeOpen = false)}>
                    {#snippet children({ errors, processing })}
                        <InputError message={errors.groups} />
                        <DialogFooter><DialogClose>{#snippet child({ props })}<Button {...props} variant="outline">Cancel</Button>{/snippet}</DialogClose><Button type="submit" disabled={processing}>Freeze account</Button></DialogFooter>
                    {/snippet}
                </Form>
            {/if}
        </DialogContent>
    </Dialog>

    <Dialog bind:open={deleteOpen}>
        <DialogContent>
            {#if selectedUser}
                <DialogHeader><DialogTitle>Delete {selectedUser.name}?</DialogTitle><DialogDescription>This permanently deletes the user account.</DialogDescription></DialogHeader>
                <Form {...destroy.form(selectedUser.id)} onSuccess={() => (deleteOpen = false)}>
                    {#snippet children({ errors, processing })}
                        <InputError message={errors.groups} />
                        <DialogFooter><DialogClose>{#snippet child({ props })}<Button {...props} variant="outline">Cancel</Button>{/snippet}</DialogClose><Button type="submit" variant="destructive" disabled={processing}>Delete user</Button></DialogFooter>
                    {/snippet}
                </Form>
            {/if}
        </DialogContent>
    </Dialog>

    <div class="flex items-center justify-between text-sm">
        <p>{users.total} user{users.total === 1 ? '' : 's'}</p>
        <nav class="flex gap-3" aria-label="User pages">
            {#if users.prev_page_url}<Link href={users.prev_page_url}>Previous</Link>{/if}
            {#if users.next_page_url}<Link href={users.next_page_url}>Next</Link>{/if}
        </nav>
    </div>
</div>
