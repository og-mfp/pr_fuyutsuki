<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Hover Card", href: "/admin/ui/hover-card" }] };
</script>

<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as HoverCard from '@/components/ui/hover-card';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as HoverCard from '@/components/ui/hover-card';
<\x2fscript>

<HoverCard.Root>
    <HoverCard.Trigger>
        {#snippet child({ props })}<Button variant="link" {...props}>
                Hover for details
            </Button>{/snippet}
    </HoverCard.Trigger><HoverCard.Content>
        More information appears on hover.
    </HoverCard.Content>
</HoverCard.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Hover the trigger for supplementary details. Essential information must also remain available outside hover-only content."
>
    <HoverCard.Root>
        <HoverCard.Trigger>
            {#snippet child({ props })}<Button variant="link" {...props}>
                    Hover for details
                </Button>{/snippet}
        </HoverCard.Trigger><HoverCard.Content>
            More information appears on hover.
        </HoverCard.Content>
    </HoverCard.Root>
</Showcase>
