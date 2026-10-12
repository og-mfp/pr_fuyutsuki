# Carousel

Present a horizontally scrollable series. Import from `@/components/ui/carousel`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/carousel';
</script>

<UI.Root class="w-64">
    <UI.Content>
        <UI.Item>First slide</UI.Item>
        <UI.Item>Second slide</UI.Item>
    </UI.Content>
    <UI.Previous aria-label="Previous slide" />
    <UI.Next aria-label="Next slide" />
</UI.Root>
```

The root supports `orientation="vertical"`, Embla `opts`, and `setApi` for programmatic control.

Named exports: `Carousel`, `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/carousel/index.ts).

[Official Carousel guide](https://www.shadcn-svelte.com/docs/components/carousel).
