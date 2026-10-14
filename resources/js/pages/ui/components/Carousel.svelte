<script lang="ts">
    import * as Carousel from '@/components/ui/carousel';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Carousel from '@/components/ui/carousel';
<\x2fscript>

<Carousel.Root class="mx-auto w-[calc(100%_-_5rem)] max-w-xs">
    <Carousel.Content>
        {#each [1, 2, 3] as number}<Carousel.Item>
                <div
                    class="flex aspect-video items-center justify-center rounded-lg bg-muted text-2xl"
                >
                    {number}
                </div>
            </Carousel.Item>{/each}
    </Carousel.Content><Carousel.Previous /><Carousel.Next />
</Carousel.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <Carousel.Root class="mx-auto w-[calc(100%_-_5rem)] max-w-xs">
        <Carousel.Content>
            {#each [1, 2, 3] as number}<Carousel.Item>
                    <div
                        class="flex aspect-video items-center justify-center rounded-lg bg-muted text-2xl"
                    >
                        {number}
                    </div>
                </Carousel.Item>{/each}
        </Carousel.Content><Carousel.Previous /><Carousel.Next />
    </Carousel.Root>
</Showcase>
