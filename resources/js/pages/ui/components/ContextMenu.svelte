<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Context Menu", href: "/admin/ui/context-menu" }] };
</script>

<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as ContextMenu from '@/components/ui/context-menu';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as ContextMenu from '@/components/ui/context-menu';
<\x2fscript>

<ContextMenu.Root>
    <ContextMenu.Trigger>
        {#snippet child({ props })}<Button variant="outline" {...props}>
                Right-click here
            </Button>{/snippet}
    </ContextMenu.Trigger><ContextMenu.Content>
        <ContextMenu.Group>
            <ContextMenu.Item>Open</ContextMenu.Item><ContextMenu.Item>
                Copy
            </ContextMenu.Item>
        </ContextMenu.Group>
    </ContextMenu.Content>
</ContextMenu.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <ContextMenu.Root>
        <ContextMenu.Trigger>
            {#snippet child({ props })}<Button variant="outline" {...props}>
                    Right-click here
                </Button>{/snippet}
        </ContextMenu.Trigger><ContextMenu.Content>
            <ContextMenu.Group>
                <ContextMenu.Item>Open</ContextMenu.Item><ContextMenu.Item>
                    Copy
                </ContextMenu.Item>
            </ContextMenu.Group>
        </ContextMenu.Content>
    </ContextMenu.Root>
</Showcase>
