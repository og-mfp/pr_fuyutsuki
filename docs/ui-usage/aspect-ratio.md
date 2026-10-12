# Aspect Ratio

Keep media at a fixed ratio. Import from `@/components/ui/aspect-ratio`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/aspect-ratio';
</script>

<UI.AspectRatio ratio={16 / 9}>
    <img src="/images/preview.jpg" alt="Project preview" class="size-full object-cover" />
</UI.AspectRatio>
```

`ratio` is width divided by height; size the parent container to control the rendered width.

Named exports: `AspectRatio`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/aspect-ratio/index.ts).

[Official Aspect Ratio guide](https://www.shadcn-svelte.com/docs/components/aspect-ratio).
