<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Shared Page Header", href: "/admin/ui/shared-page-header" }] };
</script>

<script lang="ts">
    import PageHeader from '@/components/shared/PageHeader.svelte';
    import { Button } from '@/components/ui/button';
    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import PageHeader from '@/components/shared/PageHeader.svelte';
<\x2fscript>

<PageHeader title="Users" description="Manage access.">
    {#snippet actions()}<Button>Create user</Button>{/snippet}
</PageHeader>`;
</script>

<Showcase {component} {usage} accessibility="The header exposes a semantic heading and optional action snippet. Pages own the action and route.">
    <PageHeader title="Users" description="Manage access.">{#snippet actions()}<Button disabled>Create user</Button>{/snippet}</PageHeader>
</Showcase>
