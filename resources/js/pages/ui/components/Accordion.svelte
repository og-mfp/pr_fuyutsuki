<script lang="ts">
    import * as Accordion from '@/components/ui/accordion';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Accordion from '@/components/ui/accordion';
<\x2fscript>

<Accordion.Root type="single" class="max-w-md">
    <Accordion.Item value="item-1">
        <Accordion.Trigger>
            Single selection
        </Accordion.Trigger><Accordion.Content>
            Opening this item closes another open item.
        </Accordion.Content>
    </Accordion.Item>
    <Accordion.Item value="item-2">
        <Accordion.Trigger>
            Collapsible item
        </Accordion.Trigger><Accordion.Content>
            Select an open item again to close it.
        </Accordion.Content>
    </Accordion.Item>
</Accordion.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <Accordion.Root type="single" class="max-w-md">
        <Accordion.Item value="item-1">
            <Accordion.Trigger>
                Single selection
            </Accordion.Trigger><Accordion.Content>
                Opening this item closes another open item.
            </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="item-2">
            <Accordion.Trigger>
                Collapsible item
            </Accordion.Trigger><Accordion.Content>
                Select an open item again to close it.
            </Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
</Showcase>
