# Hover Card

Preview a linked resource on hover or focus. Import from `@/components/ui/hover-card`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/hover-card';
</script>

<UI.Root>
    <UI.Trigger href="/people/ada">Ada</UI.Trigger>
    <UI.Content>Ada is the project owner.</UI.Content>
</UI.Root>
```

`HoverCardContent` is portaled automatically. Keep the trigger useful as a normal link for touch users.

Named exports: `HoverCard`, `HoverCardContent`, `HoverCardTrigger`, `HoverCardPortal`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/hover-card/index.ts).

[Official Hover Card guide](https://www.shadcn-svelte.com/docs/components/hover-card).
