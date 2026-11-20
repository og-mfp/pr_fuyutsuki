<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Carousel", href: "/admin/ui/carousel" }] };
</script>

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
        <Carousel.Item><div class="flex aspect-video items-center justify-center rounded-lg bg-muted text-2xl">1</div></Carousel.Item>
        <Carousel.Item><div class="flex aspect-video items-center justify-center rounded-lg bg-muted text-2xl">2</div></Carousel.Item>
        <Carousel.Item><div class="flex aspect-video items-center justify-center rounded-lg bg-muted text-2xl">3</div></Carousel.Item>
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
            <Carousel.Item><div class="flex aspect-video items-center justify-center rounded-lg bg-muted text-2xl">1</div></Carousel.Item>
            <Carousel.Item><div class="flex aspect-video items-center justify-center rounded-lg bg-muted text-2xl">2</div></Carousel.Item>
            <Carousel.Item><div class="flex aspect-video items-center justify-center rounded-lg bg-muted text-2xl">3</div></Carousel.Item>
        </Carousel.Content><Carousel.Previous /><Carousel.Next />
    </Carousel.Root>
</Showcase>
