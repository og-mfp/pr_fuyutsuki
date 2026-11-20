<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Drawer", href: "/admin/ui/drawer" }] };
</script>

<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Drawer from '@/components/ui/drawer';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Drawer from '@/components/ui/drawer';
<\x2fscript>

<Drawer.Root>
    <Drawer.Trigger>
        {#snippet child({ props })}<Button variant="outline" {...props}>
                Open drawer
            </Button>{/snippet}
    </Drawer.Trigger><Drawer.Content>
        <Drawer.Header>
            <Drawer.Title>Example drawer</Drawer.Title><Drawer.Description>
                Drawer content goes here.
            </Drawer.Description>
        </Drawer.Header>
    </Drawer.Content>
</Drawer.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <Drawer.Root>
        <Drawer.Trigger>
            {#snippet child({ props })}<Button variant="outline" {...props}>
                    Open drawer
                </Button>{/snippet}
        </Drawer.Trigger><Drawer.Content>
            <Drawer.Header>
                <Drawer.Title>Example drawer</Drawer.Title><Drawer.Description>
                    Drawer content goes here.
                </Drawer.Description>
            </Drawer.Header>
        </Drawer.Content>
    </Drawer.Root>
</Showcase>
