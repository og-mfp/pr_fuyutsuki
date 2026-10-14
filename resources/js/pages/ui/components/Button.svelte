<script lang="ts">
    import { Button } from '@/components/ui/button';
    import { Spinner } from '@/components/ui/spinner';
    let clicks = $state(0);
    const variants = [
        'default',
        'secondary',
        'outline',
        'ghost',
        'destructive',
        'link',
    ] as const;
    const sizes = ['xs', 'sm', 'default', 'lg'] as const;

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Button } from '@/components/ui/button';
    import { Spinner } from '@/components/ui/spinner';
    let clicks = $state(0);
    const variants = [
        'default',
        'secondary',
        'outline',
        'ghost',
        'destructive',
        'link',
    ] as const;
    const sizes = ['xs', 'sm', 'default', 'lg'] as const;
<\x2fscript>

<div class="flex flex-col gap-4">
    <div class="flex flex-wrap gap-2">
        {#each variants as variant}<Button {variant} onclick={() => clicks++}>
                {variant}
            </Button>{/each}
    </div>
    <div class="flex flex-wrap items-center gap-2">
        {#each sizes as size}<Button {size} onclick={() => clicks++}>
                {size}
            </Button>{/each}<Button disabled>Disabled</Button><Button disabled>
            <Spinner data-icon="inline-start" />Saving
        </Button>
    </div>
    <p role="status">Button clicks: {clicks}</p>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-col gap-4">
        <div class="flex flex-wrap gap-2">
            {#each variants as variant}<Button
                    {variant}
                    onclick={() => clicks++}
                >
                    {variant}
                </Button>{/each}
        </div>
        <div class="flex flex-wrap items-center gap-2">
            {#each sizes as size}<Button {size} onclick={() => clicks++}>
                    {size}
                </Button>{/each}<Button disabled>Disabled</Button><Button
                disabled
            >
                <Spinner data-icon="inline-start" />Saving
            </Button>
        </div>
        <p role="status">Button clicks: {clicks}</p>
    </div>
</Showcase>
