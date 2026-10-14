<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Sheet from '@/components/ui/sheet';

    const sides = ['top', 'right', 'bottom', 'left'] as const;

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Sheet from '@/components/ui/sheet';

    const sides = ['top', 'right', 'bottom', 'left'] as const;
<\x2fscript>

<div class="flex flex-wrap gap-2">
    {#each sides as side (side)}
        <Sheet.Root>
            <Sheet.Trigger>
                {#snippet child({ props })}
                    <Button variant="outline" {...props}>
                        Open {side} sheet
                    </Button>
                {/snippet}
            </Sheet.Trigger>
            <Sheet.Content {side}>
                <Sheet.Header>
                    <Sheet.Title>Example sheet</Sheet.Title>
                    <Sheet.Description>
                        This panel opens from the {side} edge.
                    </Sheet.Description>
                </Sheet.Header>
                <Sheet.Footer>
                    <Sheet.Close>
                        {#snippet child({ props })}
                            <Button variant="outline" {...props}>Close</Button>
                        {/snippet}
                    </Sheet.Close>
                </Sheet.Footer>
            </Sheet.Content>
        </Sheet.Root>
    {/each}
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-wrap gap-2">
        {#each sides as side (side)}
            <Sheet.Root>
                <Sheet.Trigger>
                    {#snippet child({ props })}
                        <Button variant="outline" {...props}>
                            Open {side} sheet
                        </Button>
                    {/snippet}
                </Sheet.Trigger>
                <Sheet.Content {side}>
                    <Sheet.Header>
                        <Sheet.Title>Example sheet</Sheet.Title>
                        <Sheet.Description>
                            This panel opens from the {side} edge.
                        </Sheet.Description>
                    </Sheet.Header>
                    <Sheet.Footer>
                        <Sheet.Close>
                            {#snippet child({ props })}
                                <Button variant="outline" {...props}>
                                    Close
                                </Button>
                            {/snippet}
                        </Sheet.Close>
                    </Sheet.Footer>
                </Sheet.Content>
            </Sheet.Root>
        {/each}
    </div>
</Showcase>
