<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Popover", href: "/admin/ui/popover" }] };
</script>

<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Popover from '@/components/ui/popover';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Popover from '@/components/ui/popover';
<\x2fscript>

<Popover.Root>
    <Popover.Trigger>
        {#snippet child({ props })}<Button variant="outline" {...props}>
                Open popover
            </Button>{/snippet}
    </Popover.Trigger><Popover.Content>
        <Popover.Header>
            <Popover.Title>Popover</Popover.Title><Popover.Description>
                More information here.
            </Popover.Description>
        </Popover.Header>
    </Popover.Content>
</Popover.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <Popover.Root>
        <Popover.Trigger>
            {#snippet child({ props })}<Button variant="outline" {...props}>
                    Open popover
                </Button>{/snippet}
        </Popover.Trigger><Popover.Content>
            <Popover.Header>
                <Popover.Title>Popover</Popover.Title><Popover.Description>
                    More information here.
                </Popover.Description>
            </Popover.Header>
        </Popover.Content>
    </Popover.Root>
</Showcase>
