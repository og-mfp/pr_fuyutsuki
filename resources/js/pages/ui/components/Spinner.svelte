<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Spinner", href: "/admin/ui/spinner" }] };
</script>

<script lang="ts">
    import { Spinner } from '@/components/ui/spinner';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Spinner } from '@/components/ui/spinner';
<\x2fscript>

<div class="flex items-center gap-4">
    <Spinner class="size-3" aria-label="Small loading indicator" /><Spinner
        aria-label="Loading indicator"
    /><Spinner class="size-6" aria-label="Large loading indicator" />
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex items-center gap-4">
        <Spinner class="size-3" aria-label="Small loading indicator" /><Spinner
            aria-label="Loading indicator"
        /><Spinner class="size-6" aria-label="Large loading indicator" />
    </div>
</Showcase>
