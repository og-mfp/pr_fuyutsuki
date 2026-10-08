<script lang="ts">
    import { Form, Link, page } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import InputError from '@/components/InputError.svelte';
    import PasswordInput from '@/components/PasswordInput.svelte';
    import { Button } from '@/components/ui/button';
    import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import * as Table from '@/components/ui/table';
    import { can } from '@/lib/can';
    import { index, store, update, destroy, passwordReset, freeze, unfreeze } from '@/routes/admin/users';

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
</script>

<AppHead title="Users" />
<div class="space-y-6 p-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-semibold">Users</h1>
        {#if can(permissions, 'users.create')}
            <Dialog bind:open={createOpen}>
                <DialogTrigger>{#snippet child({ props })}<Button {...props}>Create user</Button>{/snippet}</DialogTrigger>
                <DialogContent class="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                    <DialogTitle>Create user</DialogTitle>
                    <Form {...store.form()} resetOnSuccess onSuccess={() => (createOpen = false)} class="grid gap-3">
                        {#snippet children({ errors, processing })}
                            <Label for="new-name">Name</Label><Input id="new-name" name="name" required /><InputError message={errors.name} />
                            <Label for="new-email">Email</Label><Input id="new-email" name="email" type="email" required /><InputError message={errors.email} />
                            <Label for="new-password">Password</Label><PasswordInput id="new-password" name="password" passwordrules={passwordRules} required /><InputError message={errors.password} />
                            <Label for="new-confirmation">Confirm password</Label><PasswordInput id="new-confirmation" name="password_confirmation" passwordrules={passwordRules} required />
                            {#if can(permissions, 'permissions.assign')}
                                <fieldset><legend class="font-medium">Groups</legend><div class="flex flex-wrap gap-3">{#each groups.filter((group) => group.assignable) as group}<label><input type="checkbox" name="groups[]" value={group.id} /> {group.name}</label>{/each}</div></fieldset>
                            {/if}
                            <InputError message={errors.groups} />
                            <Button type="submit" disabled={processing}>Create</Button>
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
        <Table.Root>
            <Table.Header><Table.Row>
                <Table.Head>Name</Table.Head><Table.Head>Email</Table.Head><Table.Head>Groups</Table.Head>
                <Table.Head>Status</Table.Head><Table.Head>Created</Table.Head><Table.Head class="text-right">Actions</Table.Head>
            </Table.Row></Table.Header>
            <Table.Body>
                {#each users.data as user (user.id)}
                    <Table.Row>
                        <Table.Cell class="font-medium">{user.name}</Table.Cell>
                        <Table.Cell>{user.email}</Table.Cell>
                        <Table.Cell>{user.groups.map((group) => group.name).join(', ') || 'None'}</Table.Cell>
                        <Table.Cell>{user.frozen_at ? 'Frozen' : 'Active'} · {user.email_verified_at ? 'Verified' : 'Unverified'}</Table.Cell>
                        <Table.Cell>{new Date(user.created_at).toLocaleDateString()}</Table.Cell>
                        <Table.Cell><div class="flex justify-end gap-2">
                            {#if can(permissions, 'users.update') && (!user.groups.some((group) => group.slug === 'super-admin') || page.props.auth.user.groups.includes('super-admin'))}
                                <Dialog>
                                    <DialogTrigger>{#snippet child({ props })}<Button {...props} variant="outline" size="sm">Edit</Button>{/snippet}</DialogTrigger>
                                    <DialogContent class="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                                        <DialogTitle>Edit {user.name}</DialogTitle>
                                        <Form {...update.form(user.id)} class="grid gap-3">
                                            {#snippet children({ errors, processing })}
                                                <Label for="name-{user.id}">Name</Label><Input id="name-{user.id}" name="name" value={user.name} required /><InputError message={errors.name} />
                                                <Label for="email-{user.id}">Email</Label><Input id="email-{user.id}" name="email" type="email" value={user.email} required /><InputError message={errors.email} />
                                                {#if can(permissions, 'permissions.assign')}
                                                    <input type="hidden" name="groups_present" value="1" />
                                                    <fieldset><legend class="font-medium">Groups</legend><div class="flex flex-wrap gap-3">{#each groups as group}<label><input type="checkbox" name="groups[]" value={group.id} disabled={!group.assignable} checked={user.groups.some((assigned) => assigned.id === group.id)} /> {group.name}{!group.assignable ? ' (restricted)' : ''}</label>{#if !group.assignable && user.groups.some((assigned) => assigned.id === group.id)}<input type="hidden" name="groups[]" value={group.id} />{/if}{/each}</div></fieldset>
                                                    <InputError message={errors.groups} />
                                                {/if}
                                                <Button type="submit" disabled={processing}>Save</Button>
                                            {/snippet}
                                        </Form>
                                    </DialogContent>
                                </Dialog>
                                <Dialog>
                                    <DialogTrigger>{#snippet child({ props })}<Button {...props} variant="outline" size="sm">Reset password</Button>{/snippet}</DialogTrigger>
                                    <DialogContent>
                                        <DialogTitle>Send password reset link?</DialogTitle>
                                        <DialogDescription>A reset link will be sent to {user.email}. The current password stays valid until the user changes it.</DialogDescription>
                                        <Form {...passwordReset.form(user.id)}>
                                            {#snippet children({ errors, processing })}
                                                <InputError message={errors.password_reset} />
                                                <Button type="submit" disabled={processing}>Send reset link</Button>
                                            {/snippet}
                                        </Form>
                                    </DialogContent>
                                </Dialog>
                                {#if user.frozen_at}
                                    <Form {...unfreeze.form(user.id)}>{#snippet children({ processing })}<Button type="submit" variant="outline" size="sm" disabled={processing}>Unfreeze</Button>{/snippet}</Form>
                                {:else if user.id !== page.props.auth.user.id}
                                    <Dialog>
                                        <DialogTrigger>{#snippet child({ props })}<Button {...props} variant="outline" size="sm">Freeze</Button>{/snippet}</DialogTrigger>
                                        <DialogContent>
                                            <DialogTitle>Freeze {user.name}?</DialogTitle>
                                            <DialogDescription>The account will be signed out and blocked from signing in until unfrozen.</DialogDescription>
                                            <Form {...freeze.form(user.id)}>
                                                {#snippet children({ errors, processing })}
                                                    <InputError message={errors.groups} />
                                                    <Button type="submit" disabled={processing}>Freeze account</Button>
                                                {/snippet}
                                            </Form>
                                        </DialogContent>
                                    </Dialog>
                                {/if}
                            {/if}
                            {#if can(permissions, 'users.delete') && (!user.groups.some((group) => group.slug === 'super-admin') || page.props.auth.user.groups.includes('super-admin')) && user.id !== page.props.auth.user.id}
                                <Dialog>
                                    <DialogTrigger>{#snippet child({ props })}<Button {...props} variant="destructive" size="sm">Delete</Button>{/snippet}</DialogTrigger>
                                    <DialogContent>
                                        <DialogTitle>Delete {user.name}?</DialogTitle>
                                        <DialogDescription>This permanently deletes the user account.</DialogDescription>
                                        <Form {...destroy.form(user.id)}>{#snippet children({ errors, processing })}<InputError message={errors.groups} /><Button type="submit" variant="destructive" disabled={processing}>Delete user</Button>{/snippet}</Form>
                                    </DialogContent>
                                </Dialog>
                            {/if}
                        </div></Table.Cell>
                    </Table.Row>
                {:else}
                    <Table.Row><Table.Cell colspan={6} class="py-8 text-center text-muted-foreground">No users found.</Table.Cell></Table.Row>
                {/each}
            </Table.Body>
        </Table.Root>
    </div>
    <div class="flex items-center justify-between text-sm">
        <p>{users.total} user{users.total === 1 ? '' : 's'}</p>
        <nav class="flex gap-3" aria-label="User pages">
            {#if users.prev_page_url}<Link href={users.prev_page_url}>Previous</Link>{/if}
            {#if users.next_page_url}<Link href={users.next_page_url}>Next</Link>{/if}
        </nav>
    </div>
</div>
