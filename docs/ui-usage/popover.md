# Popover

Show anchored interactive content. Import from `@/components/ui/popover`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/popover';
    import { Button } from '@/components/ui/button';
</script>

<UI.Root>
    <UI.Trigger>
        {#snippet child({ props })}<Button variant="outline" {...props}>Filters</Button>{/snippet}
    </UI.Trigger>
    <UI.Content>
        <UI.Header><UI.Title>Filters</UI.Title><UI.Description>Refine results.</UI.Description></UI.Header>
    </UI.Content>
</UI.Root>
```

`Popover` supports `bind:open`. Forward trigger props through the `child` snippet; `PopoverClose` and `PopoverPortal` are also exported.

Named exports: `Popover`, `PopoverContent`, `PopoverDescription`, `PopoverHeader`, `PopoverTitle`, `PopoverTrigger`, `PopoverClose`, `PopoverPortal`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/popover/index.ts).

[Official Popover guide](https://www.shadcn-svelte.com/docs/components/popover).
