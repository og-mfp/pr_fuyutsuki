# Bubble

Display a short conversation bubble. Import from `@/components/ui/bubble`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/bubble';
</script>

<UI.Root variant="secondary" align="start">
    <UI.Content>Hello! How can I help?</UI.Content>
</UI.Root>
```

`BubbleGroup` groups consecutive bubbles; `BubbleReactions` adds reaction content. Use `align="end"` for outgoing messages.

Named exports: `Bubble`, `BubbleGroup`, `BubbleContent`, `BubbleReactions`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/bubble/index.ts).

[Official Bubble guide](https://www.shadcn-svelte.com/docs/components/bubble).
