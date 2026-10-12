# Menubar

Create a desktop-style application menu. Import from `@/components/ui/menubar`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/menubar';
</script>

<UI.Root>
    <UI.Menu>
        <UI.Trigger>File</UI.Trigger>
        <UI.Content>
            <UI.Item>New</UI.Item>
            <UI.Item>Open</UI.Item>
        </UI.Content>
    </UI.Menu>
</UI.Root>
```

Checkbox, radio, submenu, shortcut, label, group, and separator parts are exported for larger menus.

Named exports: `Menubar`, `MenubarCheckboxItem`, `MenubarContent`, `MenubarItem`, `MenubarRadioItem`, `MenubarSeparator`, `MenubarShortcut`, `MenubarSubContent`, `MenubarSubTrigger`, `MenubarTrigger`, `MenubarMenu`, `MenubarGroup`, `MenubarSub`, `MenubarRadioGroup`, `MenubarLabel`, `MenubarGroupHeading`, `MenubarPortal`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/menubar/index.ts).

[Official Menubar guide](https://www.shadcn-svelte.com/docs/components/menubar).
