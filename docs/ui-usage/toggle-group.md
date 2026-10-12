# Toggle Group

Choose one or more related toggle options. Import from `@/components/ui/toggle-group`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/toggle-group';
    let alignment = $state('left');
</script>

<UI.Root type="single" bind:value={alignment} aria-label="Text alignment">
    <UI.Item value="left">Left</UI.Item>
    <UI.Item value="center">Center</UI.Item>
</UI.Root>
```

Use `type="multiple"` for independent selections. Root `variant`, `size`, `orientation`, and `spacing` style all items together.

Named exports: `ToggleGroup`, `ToggleGroupItem`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/toggle-group/index.ts).

[Official Toggle Group guide](https://www.shadcn-svelte.com/docs/components/toggle-group).
