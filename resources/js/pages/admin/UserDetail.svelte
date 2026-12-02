<script module lang="ts">
    export const layout = {
        breadcrumbs: [
            { title: 'Users', href: '/admin/users' },
            { title: 'User detail', href: '#user-details' },
        ],
    };
</script>

<script lang="ts">
    import { Link, page } from "@inertiajs/svelte";
    import AppHead from "@/components/AppHead.svelte";
    import PageHeader from "@/components/shared/PageHeader.svelte";
    import StatusBadge from "@/components/shared/StatusBadge.svelte";
    import { Badge } from "@/components/ui/badge";
    import { buttonVariants } from "@/components/ui/button";
    import * as Card from "@/components/ui/card";
    import * as Empty from "@/components/ui/empty";
    import { Spinner } from "@/components/ui/spinner";
    import usersRoutes from "@/routes/admin/users";
    import { formatDate } from "@/lib/date-format";

    type Permission = { id: number; name: string; slug: string };
    type Role = { id: number; name: string; slug: string; permissions: Permission[] };
    type Group = { id: number; name: string; slug: string; roles: Role[] };
    type UserInfo = { id: number; name: string; email: string; email_verified_at: string | null; frozen_at: string | null; created_at: string; full_name: string | null; date_of_birth: string | null; primary_phone: string | null; secondary_phone: string | null };
    let { user, groups, permissionSlugs, trustedDeviceCount }: { user?: UserInfo; groups?: Group[]; permissionSlugs?: string[]; trustedDeviceCount?: number } = $props();
    const localization = $derived(page.props.auth.user.localization as { date_format: string; timezone: string });
</script>

<AppHead title={user ? `User: ${user.name}` : "User details"} />

<div id="user-details" class="flex min-w-0 flex-col gap-6 p-4 [overflow-wrap:anywhere]">
    <PageHeader title={user?.name ?? "User details"} description={user?.email ?? "Account, profile, and access overview."} class="[&>div]:min-w-0 [&>div]:max-w-full">
        {#snippet actions()}
            <Link href={usersRoutes.index.url()} class={buttonVariants({ variant: "outline" })}>
                Back to users
            </Link>
        {/snippet}
    </PageHeader>

    {#if user && groups && permissionSlugs && trustedDeviceCount !== undefined}
        <div class="grid min-w-0 gap-4 lg:grid-cols-2">
            <section aria-labelledby="account-heading" class="min-w-0">
                <Card.Root class="h-full min-w-0">
                    <Card.Header>
                        <Card.Title><h2 id="account-heading">Account</h2></Card.Title>
                        <Card.Description>Account status and security information.</Card.Description>
                    </Card.Header>
                    <Card.Content>
                        <dl class="grid gap-4 sm:grid-cols-2">
                            <div class="flex min-w-0 flex-col gap-1">
                                <dt class="text-muted-foreground">Status</dt>
                                <dd><StatusBadge status={user.frozen_at ? "frozen" : "active"} /></dd>
                            </div>
                            <div class="flex min-w-0 flex-col gap-1">
                                <dt class="text-muted-foreground">Email verification</dt>
                                <dd><StatusBadge status={user.email_verified_at ? "active" : "pending"} label={user.email_verified_at ? "Verified" : "Unverified"} /></dd>
                            </div>
                            <div class="flex min-w-0 flex-col gap-1">
                                <dt class="text-muted-foreground">Created</dt>
                                <dd>{formatDate(new Date(user.created_at).toLocaleDateString('en-CA', { timeZone: localization.timezone }), localization.date_format)}</dd>
                            </div>
                            <div class="flex min-w-0 flex-col gap-1">
                                <dt class="text-muted-foreground">Trusted devices</dt>
                                <dd>{trustedDeviceCount}</dd>
                            </div>
                        </dl>
                    </Card.Content>
                </Card.Root>
            </section>

            <section aria-labelledby="profile-heading" class="min-w-0">
                <Card.Root class="h-full min-w-0">
                    <Card.Header>
                        <Card.Title><h2 id="profile-heading">Profile</h2></Card.Title>
                        <Card.Description>Personal information and contact details.</Card.Description>
                    </Card.Header>
                    <Card.Content>
                        <dl class="grid gap-4 sm:grid-cols-2">
                            <div class="flex min-w-0 flex-col gap-1">
                                <dt class="text-muted-foreground">Full name</dt>
                                <dd>{user.full_name || "Not provided"}</dd>
                            </div>
                            <div class="flex min-w-0 flex-col gap-1">
                                <dt class="text-muted-foreground">Date of birth</dt>
                                <dd>{user.date_of_birth ? formatDate(user.date_of_birth.slice(0, 10), localization.date_format) : "Not provided"}</dd>
                            </div>
                            <div class="flex min-w-0 flex-col gap-1">
                                <dt class="text-muted-foreground">Primary phone</dt>
                                <dd>{user.primary_phone || "Not provided"}</dd>
                            </div>
                            <div class="flex min-w-0 flex-col gap-1">
                                <dt class="text-muted-foreground">Secondary phone</dt>
                                <dd>{user.secondary_phone || "Not provided"}</dd>
                            </div>
                        </dl>
                    </Card.Content>
                </Card.Root>
            </section>
        </div>

        <section aria-labelledby="groups-heading" class="min-w-0">
            <Card.Root class="min-w-0">
                <Card.Header>
                    <Card.Title><h2 id="groups-heading">Groups and roles</h2></Card.Title>
                    <Card.Description>Group memberships and the permissions assigned to each role.</Card.Description>
                </Card.Header>
                <Card.Content class="flex min-w-0 flex-col gap-4">
                    {#each groups as group (group.id)}
                        <article aria-labelledby={`group-${group.id}`} class="flex min-w-0 flex-col gap-4 rounded-lg border p-4">
                            <div class="flex min-w-0 flex-col gap-1">
                                <h3 id={`group-${group.id}`} class="font-medium">{group.name}</h3>
                                <p class="text-sm text-muted-foreground">{group.slug}</p>
                            </div>
                            {#each group.roles as role (role.id)}
                                <div class="flex min-w-0 flex-col gap-2 border-l-2 pl-4">
                                    <h4 class="font-medium">{role.name}</h4>
                                    {#if role.permissions.length}
                                        <ul aria-label={`${role.name} permissions`} class="flex min-w-0 flex-wrap gap-2">
                                            {#each role.permissions as permission (permission.id)}
                                                <li class="min-w-0 max-w-full"><Badge variant="outline" class="h-auto max-w-full whitespace-normal text-left [overflow-wrap:anywhere]">{permission.name}</Badge></li>
                                            {/each}
                                        </ul>
                                    {:else}
                                        <p class="text-sm text-muted-foreground">No permissions assigned to this role.</p>
                                    {/if}
                                </div>
                            {:else}
                                <p class="text-sm text-muted-foreground">No roles assigned to this group.</p>
                            {/each}
                        </article>
                    {:else}
                        <Empty.Root>
                            <Empty.Header>
                                <Empty.Title>No groups assigned.</Empty.Title>
                                <Empty.Description>This user has no group memberships.</Empty.Description>
                            </Empty.Header>
                        </Empty.Root>
                    {/each}
                </Card.Content>
                <Card.Footer><p class="text-muted-foreground">{groups.length} {groups.length === 1 ? "group" : "groups"} assigned</p></Card.Footer>
            </Card.Root>
        </section>

        <section aria-labelledby="permissions-heading" class="min-w-0">
            <Card.Root class="min-w-0">
                <Card.Header>
                    <Card.Title><h2 id="permissions-heading">Effective permissions</h2></Card.Title>
                    <Card.Description>Combined permissions for this account, as reported by the server.</Card.Description>
                </Card.Header>
                <Card.Content class="min-w-0">
                    {#if permissionSlugs.length}
                        <ul aria-label="Effective permissions" class="flex min-w-0 flex-wrap gap-2">
                            {#each permissionSlugs as permission (permission)}
                                <li class="min-w-0 max-w-full"><Badge variant="secondary" class="h-auto max-w-full whitespace-normal text-left [overflow-wrap:anywhere]">{permission}</Badge></li>
                            {/each}
                        </ul>
                    {:else}
                        <Empty.Root>
                            <Empty.Header>
                                <Empty.Title>No effective permissions.</Empty.Title>
                                <Empty.Description>No permissions are currently granted to this account.</Empty.Description>
                            </Empty.Header>
                        </Empty.Root>
                    {/if}
                </Card.Content>
                <Card.Footer><p class="text-muted-foreground">{permissionSlugs.length} {permissionSlugs.length === 1 ? "permission" : "permissions"}</p></Card.Footer>
            </Card.Root>
        </section>
    {:else}
        <div role="status" aria-live="polite" class="flex min-h-64 items-center justify-center gap-3 p-4">
            <Spinner aria-hidden="true" />
            <p>Loading user details…</p>
        </div>
    {/if}
</div>
