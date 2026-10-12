# Command

Offer a searchable action list. Import from `@/components/ui/command`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/command';
</script>

<UI.Root>
    <UI.Input placeholder="Search actions" />
    <UI.List>
        <UI.Empty>No results</UI.Empty>
        <UI.Group heading="Navigation">
            <UI.Item value="profile">Profile</UI.Item>
        </UI.Group>
    </UI.List>
</UI.Root>
```

`CommandDialog` wraps the palette in a dialog. `LinkItem`, `Separator`, `Shortcut`, and `Loading` cover navigation and richer states.

Named exports: `Command`, `CommandDialog`, `CommandEmpty`, `CommandGroup`, `CommandItem`, `CommandLinkItem`, `CommandInput`, `CommandList`, `CommandSeparator`, `CommandShortcut`, `CommandLoading`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/command/index.ts).

[Official Command guide](https://www.shadcn-svelte.com/docs/components/command).
