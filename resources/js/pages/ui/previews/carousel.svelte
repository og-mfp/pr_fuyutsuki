<script lang="ts">
    import * as Carousel from '@/components/ui/carousel';
</script>

<Carousel.Root class="mx-auto max-w-xs"><Carousel.Content>{#each [1, 2, 3] as number}<Carousel.Item><div class="flex aspect-video items-center justify-center rounded-lg bg-muted text-2xl">{number}</div></Carousel.Item>{/each}</Carousel.Content><Carousel.Previous /><Carousel.Next /></Carousel.Root>
