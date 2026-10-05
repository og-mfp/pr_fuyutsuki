<script module lang="ts">
    import { show } from '@/routes/access';

    export const layout = {
        breadcrumbs: [{ title: 'Access management', href: show() }],
    };
</script>

<script lang="ts">
    import { Form, page } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import Heading from '@/components/Heading.svelte';
    import InputError from '@/components/InputError.svelte';
    import PasswordInput from '@/components/PasswordInput.svelte';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import { destroy as destroyGroup, store as storeGroup, update as updateGroup } from '@/routes/access/groups';
    import { destroy as destroyPermission, store as storePermission, update as updatePermission } from '@/routes/access/permissions';
    import { destroy as destroyUser, store as storeUser, update as updateUser } from '@/routes/access/users';

    type Permission = { id: number; name: string };
    type Group = Permission & { permissions: Permission[] };
    type ManagedUser = { id: number; name: string; email: string; roles: Permission[] };

    let { users, groups, permissions, passwordRules }: {
        users: ManagedUser[];
        groups: Group[];
        permissions: Permission[];
        passwordRules: string;
    } = $props();

    const currentUserId = $derived(page.props.auth.user.id);
</script>

<AppHead title="Access management" />
<h1 class="sr-only">Access management</h1>

<div class="space-y-12">
    <section class="space-y-6">
        <Heading variant="small" title="User management" description="Create users and assign their groups" />

        <Form {...storeUser.form()} resetOnSuccess class="grid gap-4 rounded-lg border p-4">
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
                <Button type="submit" class="w-fit" disabled={processing}>Create user</Button>
            {/snippet}
        </Form>

        <div class="space-y-2">
            {#each users as user (user.id)}
                <details class="rounded-lg border p-4">
                    <summary class="cursor-pointer font-medium">
                        {user.name} <span class="font-normal text-muted-foreground">— {user.email}</span>
                    </summary>
                    <div class="mt-4 space-y-4">
                        <Form {...updateUser.form(user.id)} options={{ preserveScroll: true }} class="grid gap-4">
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
                                <Button type="submit" class="w-fit" disabled={processing}>Save user</Button>
                            {/snippet}
                        </Form>
                        {#if user.id !== currentUserId}
                            <Form {...destroyUser.form(user.id)} options={{ preserveScroll: true }}>
                                {#snippet children({ processing })}
                                    <Button type="submit" variant="destructive" size="sm" disabled={processing}>Delete user</Button>
                                {/snippet}
                            </Form>
                        {/if}
                    </div>
                </details>
            {/each}
        </div>
    </section>

    <section class="space-y-6">
        <Heading variant="small" title="Group management" description="Create groups and assign their permissions" />
        <Form {...storeGroup.form()} resetOnSuccess class="grid gap-4 rounded-lg border p-4">
            {#snippet children({ errors, processing })}
                <div class="grid gap-2">
                    <Label for="new-group-name">Name</Label>
                    <Input id="new-group-name" name="name" required />
                    <InputError message={errors.name} />
                </div>
                <fieldset class="space-y-2">
                    <legend class="text-sm font-medium">Permissions</legend>
                    <div class="flex flex-wrap gap-4">
                        {#each permissions as permission (permission.id)}
                            <label class="flex items-center gap-2 text-sm">
                                <input type="checkbox" name="permissions[]" value={permission.name} />
                                {permission.name}
                            </label>
                        {/each}
                    </div>
                </fieldset>
                <Button type="submit" class="w-fit" disabled={processing}>Create group</Button>
            {/snippet}
        </Form>

        <div class="space-y-2">
            {#each groups as group (group.id)}
                <details class="rounded-lg border p-4">
                    <summary class="cursor-pointer font-medium">{group.name}</summary>
                    <div class="mt-4 space-y-4">
                        <Form {...updateGroup.form(group.id)} options={{ preserveScroll: true }} class="grid gap-4">
                            {#snippet children({ errors, processing })}
                                <div class="grid gap-2">
                                    <Label for="group-{group.id}-name">Name</Label>
                                    <Input id="group-{group.id}-name" name="name" value={group.name} required />
                                    <InputError message={errors.name} />
                                </div>
                                <fieldset class="space-y-2">
                                    <legend class="text-sm font-medium">Permissions</legend>
                                    <div class="flex flex-wrap gap-4">
                                        {#each permissions as permission (permission.id)}
                                            <label class="flex items-center gap-2 text-sm">
                                                <input type="checkbox" name="permissions[]" value={permission.name} checked={group.permissions.some((assigned) => assigned.id === permission.id)} />
                                                {permission.name}
                                            </label>
                                        {/each}
                                    </div>
                                </fieldset>
                                <Button type="submit" class="w-fit" disabled={processing}>Save group</Button>
                            {/snippet}
                        </Form>
                        <Form {...destroyGroup.form(group.id)} options={{ preserveScroll: true }}>
                            {#snippet children({ processing })}
                                <Button type="submit" variant="destructive" size="sm" disabled={processing}>Delete group</Button>
                            {/snippet}
                        </Form>
                    </div>
                </details>
            {/each}
        </div>
    </section>

    <section class="space-y-6">
        <Heading variant="small" title="Permission management" description="Create and maintain application permissions" />
        <Form {...storePermission.form()} resetOnSuccess class="flex items-end gap-3 rounded-lg border p-4">
            {#snippet children({ errors, processing })}
                <div class="grid flex-1 gap-2">
                    <Label for="new-permission-name">Name</Label>
                    <Input id="new-permission-name" name="name" required />
                    <InputError message={errors.name} />
                </div>
                <Button type="submit" disabled={processing}>Create permission</Button>
            {/snippet}
        </Form>

        <div class="space-y-2">
            {#each permissions as permission (permission.id)}
                <div class="rounded-lg border p-4">
                    {#if permission.name === 'manage access'}
                        <p class="font-medium">{permission.name}</p>
                        <p class="text-sm text-muted-foreground">Required for RBAC administration</p>
                    {:else}
                        <div class="flex flex-col gap-3 sm:flex-row sm:items-start">
                            <Form {...updatePermission.form(permission.id)} options={{ preserveScroll: true }} class="flex flex-1 items-start gap-3">
                                {#snippet children({ errors, processing })}
                                    <div class="grid flex-1 gap-2">
                                        <Label for="permission-{permission.id}-name" class="sr-only">Permission name</Label>
                                        <Input id="permission-{permission.id}-name" name="name" value={permission.name} required />
                                        <InputError message={errors.name} />
                                    </div>
                                    <Button type="submit" size="sm" disabled={processing}>Save</Button>
                                {/snippet}
                            </Form>
                            <Form {...destroyPermission.form(permission.id)} options={{ preserveScroll: true }}>
                                {#snippet children({ processing })}
                                    <Button type="submit" variant="destructive" size="sm" disabled={processing}>Delete</Button>
                                {/snippet}
                            </Form>
                        </div>
                    {/if}
                </div>
            {/each}
        </div>
    </section>
</div>
