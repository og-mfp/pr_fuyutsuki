<script module lang="ts">
    import { dashboard } from '@/routes';
    export const layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }] };
</script>

<script lang="ts">
    import { Link, page } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import PageHeader from '@/components/shared/PageHeader.svelte';
    import * as Card from '@/components/ui/card';
    import { can } from '@/lib/can';
</script>

<AppHead title="Dashboard" />
<main class="space-y-6 p-4 md:p-6">
    <PageHeader title={`Welcome, ${page.props.auth.user.name}.`} description="pr_fuyutsuki" />
    <div class="grid gap-4 md:grid-cols-2">
        <Card.Root><Card.Header><Card.Title>Your account</Card.Title><Card.Description>Manage your profile and account settings.</Card.Description></Card.Header><Card.Content><Link class="underline" href="/settings/profile">Open profile settings</Link></Card.Content></Card.Root>
        {#if can(page.props.auth.user.permissions, 'admin.access')}
            <Card.Root><Card.Header><Card.Title>Administration</Card.Title><Card.Description>Access the tools available to your account.</Card.Description></Card.Header><Card.Content class="space-y-2"><p><Link class="underline" href="/admin">Open administration</Link></p>{#if page.props.auth.user.groups.includes('owner')}<p><Link class="underline" href="/admin/maintenance">System Health & Maintenance</Link></p>{/if}</Card.Content></Card.Root>
        {/if}
    </div>
</main>
