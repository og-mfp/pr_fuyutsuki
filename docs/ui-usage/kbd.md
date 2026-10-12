# Kbd

Show a keyboard shortcut. Import from `@/components/ui/kbd`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/kbd';
</script>

<span>Search <UI.Group><UI.Root>Ctrl</UI.Root><UI.Root>K</UI.Root></UI.Group></span>
```

Use `KbdGroup` for combinations. This is display text; implement the actual shortcut separately.

Named exports: `Kbd`, `KbdGroup`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/kbd/index.ts).

[Official Kbd guide](https://www.shadcn-svelte.com/docs/components/kbd).
