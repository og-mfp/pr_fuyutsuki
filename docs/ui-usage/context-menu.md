# Context Menu

Show actions on a context-menu gesture. Import from `@/components/ui/context-menu`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/context-menu';
</script>

<UI.Root>
    <UI.Trigger><div class="rounded border p-8">Right-click here</div></UI.Trigger>
    <UI.Content>
        <UI.Item>Rename</UI.Item>
        <UI.Item>Duplicate</UI.Item>
    </UI.Content>
</UI.Root>
```

Provide another visible path to important actions for touch and keyboard users. Checkbox, radio, submenu, group, label, separator, and shortcut parts are exported.

Named exports: `ContextMenu`, `ContextMenuSub`, `ContextMenuPortal`, `ContextMenuItem`, `ContextMenuGroupHeading`, `ContextMenuGroup`, `ContextMenuContent`, `ContextMenuTrigger`, `ContextMenuShortcut`, `ContextMenuRadioItem`, `ContextMenuSeparator`, `ContextMenuRadioGroup`, `ContextMenuSubContent`, `ContextMenuSubTrigger`, `ContextMenuCheckboxItem`, `ContextMenuLabel`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/context-menu/index.ts).

[Official Context Menu guide](https://www.shadcn-svelte.com/docs/components/context-menu).
