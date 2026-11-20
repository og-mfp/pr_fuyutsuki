<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Marker", href: "/admin/ui/marker" }] };
</script>

<script lang="ts">
    import * as Marker from '@/components/ui/marker';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Marker from '@/components/ui/marker';
<\x2fscript>

<div class="flex max-w-lg flex-col gap-4">
    <Marker.Root><Marker.Content>Default marker</Marker.Content></Marker.Root>
    <Marker.Root variant="separator">
        <Marker.Content>Separator marker</Marker.Content>
    </Marker.Root>
    <Marker.Root variant="border">
        <Marker.Content>Border marker</Marker.Content>
    </Marker.Root>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex max-w-lg flex-col gap-4">
        <Marker.Root>
            <Marker.Content>Default marker</Marker.Content>
        </Marker.Root>
        <Marker.Root variant="separator">
            <Marker.Content>Separator marker</Marker.Content>
        </Marker.Root>
        <Marker.Root variant="border">
            <Marker.Content>Border marker</Marker.Content>
        </Marker.Root>
    </div>
</Showcase>
