<script module lang="ts">
    import { users as usersRoute } from '@/routes/super/rbac';

    export const layout = {
        breadcrumbs: [
            { title: 'User management', href: usersRoute() },
        ],
    };
</script>

<script lang="ts">
    import { Form, page } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import Heading from '@/components/Heading.svelte';
    import InputError from '@/components/InputError.svelte';
    import PasswordInput from '@/components/PasswordInput.svelte';
    import { Badge } from '@/components/ui/badge';
    import { Button } from '@/components/ui/button';
    import {
        Dialog,
        DialogClose,
        DialogContent,
        DialogFooter,
        DialogTitle,
        DialogTrigger,
    } from '@/components/ui/dialog';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import { destroy, store, update } from '@/routes/access/users';

    type Group = { id: number; name: string };
    type ManagedUser = {
        id: number;
        name: string;
        email: string;
        roles: Group[];
    };

    let { users, groups, passwordRules }: {
        users: ManagedUser[];
        groups: Group[];
        passwordRules: string;
    } = $props();

    const currentUserId = $derived(page.props.auth.user.id);
    let search = $state('');
    const filteredUsers = $derived(
        users.filter((user) =>
            `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase()),
        ),
    );
</script>

<AppHead title="User management" />

<div class="space-y-6 p-4">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <Heading
            title="User management"
            description="Create users and assign their groups"
        />

        <Dialog>
            <DialogTrigger asChild>
                {#snippet children(props)}
                    <Button {...props}>Create user</Button>
                {/snippet}
            </DialogTrigger>
            <DialogContent class="sm:max-w-2xl">
                <DialogTitle>Create user</DialogTitle>
                <Form {...store.form()} resetOnSuccess class="grid gap-4">
                    {#snippet children({ errors, processing })}
                        <div class="grid gap-4 sm:grid-cols-2">
                            <div class="grid gap-2">
                                <Label for="new-user-name">Name</Label>
                                <Input id="new-user-name" name="name" required />
                                <InputError message={errors.name} />
                            </div>
                            <div class="grid gap-2">
                                <Label for="new-user-email">Email</Label>
                                <Input id="new-user-email" name="email" type="email" required />
                                <InputError message={errors.email} />
                            </div>
                            <div class="grid gap-2">
                                <Label for="new-user-password">Password</Label>
                                <PasswordInput id="new-user-password" name="password" passwordrules={passwordRules} required />
                                <InputError message={errors.password} />
                            </div>
                            <div class="grid gap-2">
                                <Label for="new-user-password-confirmation">Confirm password</Label>
                                <PasswordInput id="new-user-password-confirmation" name="password_confirmation" passwordrules={passwordRules} required />
                            </div>
                        </div>
                        <fieldset class="space-y-2">
                            <legend class="text-sm font-medium">Groups</legend>
                            <div class="flex flex-wrap gap-4">
                                {#each groups as group (group.id)}
                                    <label class="flex items-center gap-2 text-sm">
                                        <input type="checkbox" name="groups[]" value={group.name} />
                                        {group.name}
                                    </label>
                                {/each}
                            </div>
                        </fieldset>
                        <DialogFooter>
                            <DialogClose><Button variant="secondary">Cancel</Button></DialogClose>
                            <Button type="submit" disabled={processing}>Create user</Button>
                        </DialogFooter>
                    {/snippet}
                </Form>
            </DialogContent>
        </Dialog>
    </div>

    <div class="space-y-4 rounded-lg border">
        <div class="p-4">
            <Label for="user-search" class="sr-only">Search users</Label>
            <Input id="user-search" bind:value={search} placeholder="Search users..." class="max-w-sm" />
        </div>

        <div class="overflow-x-auto">
            <table class="w-full text-sm">
                <thead class="border-y bg-muted/50 text-left">
                    <tr>
                        <th class="px-4 py-3 font-medium">Name</th>
                        <th class="px-4 py-3 font-medium">Email</th>
                        <th class="px-4 py-3 font-medium">Groups</th>
                        <th class="px-4 py-3 text-right font-medium">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y">
                    {#each filteredUsers as user (user.id)}
                        <tr>
                            <td class="px-4 py-3 font-medium">{user.name}</td>
                            <td class="px-4 py-3 text-muted-foreground">{user.email}</td>
                            <td class="px-4 py-3">
                                <div class="flex flex-wrap gap-1">
                                    {#each user.roles as role (role.id)}
                                        <Badge variant="secondary">{role.name}</Badge>
                                    {:else}
                                        <span class="text-muted-foreground">None</span>
                                    {/each}
                                </div>
                            </td>
                            <td class="px-4 py-3">
                                <div class="flex justify-end gap-2">
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            {#snippet children(props)}
                                                <Button {...props} variant="outline" size="sm">Edit</Button>
                                            {/snippet}
                                        </DialogTrigger>
                                        <DialogContent class="sm:max-w-2xl">
                                            <DialogTitle>Edit {user.name}</DialogTitle>
                                            <Form {...update.form(user.id)} options={{ preserveScroll: true }} class="grid gap-4">
                                                {#snippet children({ errors, processing })}
                                                    <div class="grid gap-4 sm:grid-cols-2">
                                                        <div class="grid gap-2">
                                                            <Label for="user-{user.id}-name">Name</Label>
                                                            <Input id="user-{user.id}-name" name="name" value={user.name} required />
                                                            <InputError message={errors.name} />
                                                        </div>
                                                        <div class="grid gap-2">
                                                            <Label for="user-{user.id}-email">Email</Label>
                                                            <Input id="user-{user.id}-email" name="email" type="email" value={user.email} required />
                                                            <InputError message={errors.email} />
                                                        </div>
                                                        <div class="grid gap-2">
                                                            <Label for="user-{user.id}-password">New password (optional)</Label>
                                                            <PasswordInput id="user-{user.id}-password" name="password" passwordrules={passwordRules} />
                                                            <InputError message={errors.password} />
                                                        </div>
                                                        <div class="grid gap-2">
                                                            <Label for="user-{user.id}-password-confirmation">Confirm new password</Label>
                                                            <PasswordInput id="user-{user.id}-password-confirmation" name="password_confirmation" passwordrules={passwordRules} />
                                                        </div>
                                                    </div>
                                                    <fieldset class="space-y-2">
                                                        <legend class="text-sm font-medium">Groups</legend>
                                                        <div class="flex flex-wrap gap-4">
                                                            {#each groups as group (group.id)}
                                                                <label class="flex items-center gap-2 text-sm">
                                                                    <input type="checkbox" name="groups[]" value={group.name} checked={user.roles.some((role) => role.id === group.id)} />
                                                                    {group.name}
                                                                </label>
                                                            {/each}
                                                        </div>
                                                    </fieldset>
                                                    <DialogFooter>
                                                        <DialogClose><Button variant="secondary">Cancel</Button></DialogClose>
                                                        <Button type="submit" disabled={processing}>Save user</Button>
                                                    </DialogFooter>
                                                {/snippet}
                                            </Form>
                                        </DialogContent>
                                    </Dialog>

                                    {#if user.id !== currentUserId}
                                        <Form {...destroy.form(user.id)} options={{ preserveScroll: true }}>
                                            {#snippet children({ processing })}
                                                <Button type="submit" variant="destructive" size="sm" disabled={processing}>Delete</Button>
                                            {/snippet}
                                        </Form>
                                    {/if}
                                </div>
                            </td>
                        </tr>
                    {:else}
                        <tr>
                            <td colspan="4" class="px-4 py-8 text-center text-muted-foreground">No users found.</td>
                        </tr>
                    {/each}
                </tbody>
            </table>
        </div>
    </div>
</div>
