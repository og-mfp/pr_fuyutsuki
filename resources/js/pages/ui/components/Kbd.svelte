<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Kbd", href: "/admin/ui/kbd" }] };
</script>

<script lang="ts">
    import * as Kbd from '@/components/ui/kbd';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Kbd from '@/components/ui/kbd';
<\x2fscript>

<p>Press <Kbd.Root>Ctrl</Kbd.Root> + <Kbd.Root>K</Kbd.Root></p>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <p>Press <Kbd.Root>Ctrl</Kbd.Root> + <Kbd.Root>K</Kbd.Root></p>
</Showcase>
