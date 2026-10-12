# Scroll Area

Give overflowing content a styled scrollbar. Import from `@/components/ui/scroll-area`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/scroll-area';
</script>

<UI.Root class="h-40 w-64">
    <div class="space-y-2">Long content goes here.</div>
</UI.Root>
```

The root supplies the viewport; `ScrollAreaScrollbar` is exported for custom scrollbar composition. Set a height or width so overflow can occur.

Named exports: `ScrollArea`, `ScrollAreaScrollbar`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/scroll-area/index.ts).

[Official Scroll Area guide](https://www.shadcn-svelte.com/docs/components/scroll-area).
