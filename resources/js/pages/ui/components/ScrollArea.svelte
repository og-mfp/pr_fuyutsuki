<script lang="ts">
    import * as ScrollArea from '@/components/ui/scroll-area';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as ScrollArea from '@/components/ui/scroll-area';
<\x2fscript>

<ScrollArea.Root class="h-32 max-w-sm rounded-lg border p-3">
    <div class="flex flex-col gap-3">
        <p>Scrollable item 1</p>
        <p>Scrollable item 2</p>
        <p>Scrollable item 3</p>
        <p>Scrollable item 4</p>
        <p>Scrollable item 5</p>
        <p>Scrollable item 6</p>
    </div>
</ScrollArea.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <ScrollArea.Root class="h-32 max-w-sm rounded-lg border p-3">
        <div class="flex flex-col gap-3">
            <p>Scrollable item 1</p>
            <p>Scrollable item 2</p>
            <p>Scrollable item 3</p>
            <p>Scrollable item 4</p>
            <p>Scrollable item 5</p>
            <p>Scrollable item 6</p>
        </div>
    </ScrollArea.Root>
</Showcase>
