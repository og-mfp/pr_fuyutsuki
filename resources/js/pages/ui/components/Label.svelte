<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Label", href: "/admin/ui/label" }] };
</script>

<script lang="ts">
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    let value = $state('');

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    let value = $state('');
<\x2fscript>

<div class="flex max-w-sm items-center gap-3">
    <Label for="ui-label">Name</Label><Input bind:value id="ui-label" />
</div>

<p class="mt-3" role="status">Current value: {value || 'Empty'}</p>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex max-w-sm items-center gap-3">
        <Label for="ui-label">Name</Label><Input bind:value id="ui-label" />
    </div>

    <p class="mt-3" role="status">Current value: {value || 'Empty'}</p>
</Showcase>
