<script lang="ts">
    import * as Tabs from '@/components/ui/tabs';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Tabs from '@/components/ui/tabs';
<\x2fscript>

<Tabs.Root value="one" class="max-w-sm">
    <Tabs.List>
        <Tabs.Trigger value="one">First</Tabs.Trigger><Tabs.Trigger value="two">
            Second
        </Tabs.Trigger>
    </Tabs.List><Tabs.Content value="one">
        First tab content
    </Tabs.Content><Tabs.Content value="two">Second tab content</Tabs.Content>
</Tabs.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <Tabs.Root value="one" class="max-w-sm">
        <Tabs.List>
            <Tabs.Trigger value="one">First</Tabs.Trigger><Tabs.Trigger
                value="two"
            >
                Second
            </Tabs.Trigger>
        </Tabs.List><Tabs.Content value="one">
            First tab content
        </Tabs.Content><Tabs.Content value="two">
            Second tab content
        </Tabs.Content>
    </Tabs.Root>
</Showcase>
