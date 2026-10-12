# Item

Display one structured record with optional actions. Import from `@/components/ui/item`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/item';
</script>

<UI.Root variant="outline">
    <UI.Content>
        <UI.Title>Starter plan</UI.Title>
        <UI.Description>For small teams.</UI.Description>
    </UI.Content>
</UI.Root>
```

`ItemMedia`, `ItemActions`, `ItemHeader`, `ItemFooter`, `ItemGroup`, and `ItemSeparator` support more detailed records.

Named exports: `Item`, `ItemGroup`, `ItemSeparator`, `ItemHeader`, `ItemFooter`, `ItemContent`, `ItemTitle`, `ItemDescription`, `ItemActions`, `ItemMedia`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/item/index.ts).

[Official Item guide](https://www.shadcn-svelte.com/docs/components/item).
