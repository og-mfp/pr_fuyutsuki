<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Tooltip", href: "/admin/ui/tooltip" }] };
</script>

<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Tooltip from '@/components/ui/tooltip';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Tooltip from '@/components/ui/tooltip';
<\x2fscript>

<Tooltip.Provider>
    <Tooltip.Root>
        <Tooltip.Trigger>
            {#snippet child({ props })}<Button variant="outline" {...props}>
                    Hover for tooltip
                </Button>{/snippet}
        </Tooltip.Trigger><Tooltip.Content>Helpful detail</Tooltip.Content>
    </Tooltip.Root>
</Tooltip.Provider>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Focus the trigger with Tab or hover it. The tooltip supplements the visible button label."
>
    <Tooltip.Provider>
        <Tooltip.Root>
            <Tooltip.Trigger>
                {#snippet child({ props })}<Button variant="outline" {...props}>
                        Hover for tooltip
                    </Button>{/snippet}
            </Tooltip.Trigger><Tooltip.Content>Helpful detail</Tooltip.Content>
        </Tooltip.Root>
    </Tooltip.Provider>
</Showcase>
