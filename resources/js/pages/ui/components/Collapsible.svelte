<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Collapsible", href: "/admin/ui/collapsible" }] };
</script>

<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Collapsible from '@/components/ui/collapsible';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Collapsible from '@/components/ui/collapsible';
<\x2fscript>

<Collapsible.Root class="flex max-w-sm flex-col gap-3">
    <Collapsible.Trigger>
        {#snippet child({ props })}<Button variant="outline" {...props}>
                Show details
            </Button>{/snippet}
    </Collapsible.Trigger><Collapsible.Content>
        These details can be expanded and collapsed.
    </Collapsible.Content>
</Collapsible.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <Collapsible.Root class="flex max-w-sm flex-col gap-3">
        <Collapsible.Trigger>
            {#snippet child({ props })}<Button variant="outline" {...props}>
                    Show details
                </Button>{/snippet}
        </Collapsible.Trigger><Collapsible.Content>
            These details can be expanded and collapsed.
        </Collapsible.Content>
    </Collapsible.Root>
</Showcase>
