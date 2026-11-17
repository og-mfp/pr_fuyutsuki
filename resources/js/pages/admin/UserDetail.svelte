<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "Users" }, { title: "User detail" }] };
</script>
<script lang="ts">
    import { Link } from "@inertiajs/svelte";
    import AppHead from "@/components/AppHead.svelte";
    import PageHeader from "@/components/shared/PageHeader.svelte";
    import { Button } from "@/components/ui/button";
    import usersRoutes from "@/routes/admin/users";
    import { Spinner } from "@/components/ui/spinner";

    type Permission = { id: number; name: string; slug: string };
    type Role = { id: number; name: string; slug: string; permissions: Permission[] };
    type Group = { id: number; name: string; slug: string; roles: Role[] };
    type UserInfo = { id: number; name: string; email: string; email_verified_at: string | null; frozen_at: string | null; created_at: string; full_name: string | null; date_of_birth: string | null; primary_phone: string | null; secondary_phone: string | null };
    let { user, groups, permissionSlugs, trustedDeviceCount }: { user?: UserInfo; groups?: Group[]; permissionSlugs?: string[]; trustedDeviceCount?: number } = $props();
</script>
<AppHead title={user ? `User: ${user.name}` : "User details"} />
{#if user && groups && permissionSlugs && trustedDeviceCount !== undefined}
<div class="space-y-6 p-4">
    <PageHeader title={user.name} description={user.email}>
        {#snippet actions()}
            <Link href={usersRoutes.index.url()}>
                <Button variant="outline">Back to users</Button>
            </Link>
        {/snippet}
    </PageHeader>
    <section class="grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
        <div><h2 class="font-semibold">Account</h2><dl class="mt-2 space-y-1 text-sm"><div><dt class="inline font-medium">Status: </dt><dd class="inline">{user.frozen_at ? "Frozen" : "Active"}</dd></div><div><dt class="inline font-medium">Email: </dt><dd class="inline">{user.email_verified_at ? "Verified" : "Unverified"}</dd></div><div><dt class="inline font-medium">Created: </dt><dd class="inline">{user.created_at}</dd></div><div><dt class="inline font-medium">Trusted devices: </dt><dd class="inline">{trustedDeviceCount}</dd></div></dl></div>
        <div><h2 class="font-semibold">Profile</h2><dl class="mt-2 space-y-1 text-sm"><div><dt class="inline font-medium">Full name: </dt><dd class="inline">{user.full_name || "—"}</dd></div><div><dt class="inline font-medium">Date of birth: </dt><dd class="inline">{user.date_of_birth || "—"}</dd></div><div><dt class="inline font-medium">Primary phone: </dt><dd class="inline">{user.primary_phone || "—"}</dd></div><div><dt class="inline font-medium">Secondary phone: </dt><dd class="inline">{user.secondary_phone || "—"}</dd></div></dl></div>
    </section>
    <section class="rounded-lg border p-4 space-y-3"><h2 class="text-lg font-semibold">Groups and roles</h2>
        {#each groups as group (group.id)}<article class="rounded border p-3 space-y-2"><h3 class="font-medium">{group.name}</h3>{#each group.roles as role (role.id)}<div class="text-sm"><span class="font-medium">{role.name}: </span>{role.permissions.map((permission) => permission.name).join(", ") || "No permissions"}</div>{/each}</article>{:else}<p class="text-muted-foreground">No groups assigned.</p>{/each}
    </section>
    <section class="rounded-lg border p-4"><h2 class="text-lg font-semibold">Effective permissions</h2><p class="mt-2 text-sm">{permissionSlugs.join(", ") || "None"}</p></section>
</div>
{:else}
<div class="flex min-h-64 items-center justify-center p-4">
    <Spinner aria-label="Loading user details" class="size-7" />
</div>
{/if}
