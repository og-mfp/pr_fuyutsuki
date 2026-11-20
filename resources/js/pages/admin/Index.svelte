<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "Administration", href: "/admin" }] };
</script>

<script lang="ts">
    import { Link, page } from "@inertiajs/svelte";
    import AppHead from "@/components/AppHead.svelte";
    import PageHeader from "@/components/shared/PageHeader.svelte";
    import { can } from "@/lib/can";
    import { index as users } from "@/routes/admin/users";
    import { index as groups } from "@/routes/admin/groups";
    import { index as permissions } from "@/routes/admin/permissions";
    import { index as activityLogs } from "@/routes/admin/activity-logs";
    const abilities = $derived(page.props.auth.user.permissions);
</script>

<AppHead title="Administration" />
<div class="space-y-4 p-4">
    <PageHeader title="Administration" />
    <nav class="flex gap-4" aria-label="Administration">
        <Link href="/admin/ui">UI components</Link>
        {#if can(abilities, "users.view")}<Link href={users()}>Users</Link>{/if}
        {#if can(abilities, "groups.view")}<Link href={groups()}>Groups</Link
            >{/if}
        {#if can(abilities, "permissions.view")}<Link href={permissions()}
                >Permissions</Link
            >{/if}
        {#if can(abilities, "audit.view")}<Link href={activityLogs()}
                >Activity Logs</Link
            >{/if}
    </nav>
</div>
