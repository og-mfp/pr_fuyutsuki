<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Empty", href: "/admin/ui/empty" }] };
</script>

<script lang="ts">
    import * as Empty from '@/components/ui/empty';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Empty from '@/components/ui/empty';
<\x2fscript>

<Empty.Root>
    <Empty.Header>
        <Empty.Title>Nothing here yet</Empty.Title><Empty.Description>
            Content will appear here when available.
        </Empty.Description>
    </Empty.Header>
</Empty.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <Empty.Root>
        <Empty.Header>
            <Empty.Title>Nothing here yet</Empty.Title><Empty.Description>
                Content will appear here when available.
            </Empty.Description>
        </Empty.Header>
    </Empty.Root>
</Showcase>
