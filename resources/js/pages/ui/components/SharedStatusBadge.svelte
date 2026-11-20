<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Shared Status Badge", href: "/admin/ui/shared-status-badge" }] };
</script>

<script lang="ts">
    import StatusBadge from '@/components/shared/StatusBadge.svelte';
    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import StatusBadge from '@/components/shared/StatusBadge.svelte';
<\x2fscript>

<StatusBadge status="active" />
<StatusBadge status="pending" label="Awaiting review" accessibleText="Pending: awaiting review" />`;
</script>

<Showcase {component} {usage} accessibility="Each badge includes visible status text, so color is not the only cue. A custom accessible name can add context.">
    <div class="flex flex-wrap gap-2"><StatusBadge status="active" /><StatusBadge status="pending" /><StatusBadge status="frozen" /><StatusBadge status="inactive" /><StatusBadge status="pending" label="Awaiting review" accessibleText="Pending: awaiting review" /></div>
</Showcase>
