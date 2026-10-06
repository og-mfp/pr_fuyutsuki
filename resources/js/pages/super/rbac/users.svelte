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
    import {
        createColumnHelper,
        createPaginatedRowModel,
        createSortedRowModel,
        createTable,
        rowPaginationFeature,
        rowSortingFeature,
        sortFn_alphanumeric,
        tableFeatures,
    } from '@tanstack/svelte-table';
    import ArrowUpDown from '@lucide/svelte/icons/arrow-up-down';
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
    import * as Table from '@/components/ui/table';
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

    const features = tableFeatures({
        rowPaginationFeature,
        rowSortingFeature,
        paginatedRowModel: createPaginatedRowModel(),
        sortedRowModel: createSortedRowModel(),
        sortFns: { alphanumeric: sortFn_alphanumeric },
    });
    const columnHelper = createColumnHelper<typeof features, ManagedUser>();
    const columns = columnHelper.columns([
        columnHelper.accessor('name', { header: 'Name' }),
        columnHelper.accessor('email', { header: 'Email' }),
        columnHelper.display({ id: 'groups', header: 'Groups' }),
        columnHelper.display({ id: 'actions', header: 'Actions' }),
    ]);
    const table = createTable({
        features,
        get data() {
            return filteredUsers;
        },
        columns,
    });
</script>

<AppHead title="User management" />

<div class="space-y-6 p-4">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <Heading
            title="User management"
            description="Create users and assign their groups"
        />

        <Dialog>
            <DialogTrigger>
                {#snippet child({ props })}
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

        <div class="overflow-x-auto border-y">
            <Table.Root>
                <Table.Header class="bg-muted/50">
                    <Table.Row>
                        <Table.Head>
                            <Button variant="ghost" onclick={table.getColumn('name')?.getToggleSortingHandler()}>
                                Name <ArrowUpDown />
                            </Button>
                        </Table.Head>
                        <Table.Head>
                            <Button variant="ghost" onclick={table.getColumn('email')?.getToggleSortingHandler()}>
                                Email <ArrowUpDown />
                            </Button>
                        </Table.Head>
                        <Table.Head>Groups</Table.Head>
                        <Table.Head class="text-right">Actions</Table.Head>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    {#each table.getRowModel().rows as row (row.original.id)}
                        {@const user = row.original}
                        <Table.Row>
                            <Table.Cell class="font-medium">{user.name}</Table.Cell>
                            <Table.Cell class="text-muted-foreground">{user.email}</Table.Cell>
                            <Table.Cell>
                                <div class="flex flex-wrap gap-1">
                                    {#each user.roles as role (role.id)}
                                        <Badge variant="secondary">{role.name}</Badge>
                                    {:else}
                                        <span class="text-muted-foreground">None</span>
                                    {/each}
                                </div>
                            </Table.Cell>
                            <Table.Cell>
                                <div class="flex justify-end gap-2">
                                    <Dialog>
                                        <DialogTrigger>
                                            {#snippet child({ props })}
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
                            </Table.Cell>
                        </Table.Row>
                    {:else}
                        <Table.Row>
                            <Table.Cell colspan={4} class="h-24 text-center text-muted-foreground">No users found.</Table.Cell>
                        </Table.Row>
                    {/each}
                </Table.Body>
            </Table.Root>
        </div>

        <div class="flex items-center justify-between px-4 pb-4">
            <p class="text-sm text-muted-foreground">
                {table.getFilteredRowModel().rows.length} user(s)
            </p>
            <div class="flex gap-2">
                <Button variant="outline" size="sm" disabled={!table.getCanPreviousPage()} onclick={() => table.previousPage()}>
                    Previous
                </Button>
                <Button variant="outline" size="sm" disabled={!table.getCanNextPage()} onclick={() => table.nextPage()}>
                    Next
                </Button>
            </div>
        </div>
    </div>
</div>
