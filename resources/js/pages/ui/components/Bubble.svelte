<script lang="ts">
    import * as Bubble from '@/components/ui/bubble';
    const variants = [
        'default',
        'secondary',
        'muted',
        'tinted',
        'outline',
        'ghost',
        'destructive',
    ] as const;

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Bubble from '@/components/ui/bubble';
    const variants = [
        'default',
        'secondary',
        'muted',
        'tinted',
        'outline',
        'ghost',
        'destructive',
    ] as const;
<\x2fscript>

<div class="flex flex-col gap-4">
    {#each variants as variant}<Bubble.Root {variant}>
            <Bubble.Content>{variant} message bubble</Bubble.Content>
        </Bubble.Root>{/each}<Bubble.Root align="end">
        <Bubble.Content>Aligned to the end</Bubble.Content>
    </Bubble.Root>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-col gap-4">
        {#each variants as variant}<Bubble.Root {variant}>
                <Bubble.Content>{variant} message bubble</Bubble.Content>
            </Bubble.Root>{/each}<Bubble.Root align="end">
            <Bubble.Content>Aligned to the end</Bubble.Content>
        </Bubble.Root>
    </div>
</Showcase>
