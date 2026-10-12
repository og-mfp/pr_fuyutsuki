# Drawer

Open a panel from the screen edge. Import from `@/components/ui/drawer`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/drawer';
</script>

<UI.Root>
    <UI.Trigger>Open details</UI.Trigger>
    <UI.Content>
        <UI.Header>
            <UI.Title>Details</UI.Title>
            <UI.Description>Review this record.</UI.Description>
        </UI.Header>
        <UI.Footer><UI.Close>Done</UI.Close></UI.Footer>
    </UI.Content>
</UI.Root>
```

`open` and `activeSnapPoint` are bindable. Use `NestedRoot` for a drawer opened inside another drawer.

Named exports: `Drawer`, `DrawerNestedRoot`, `DrawerContent`, `DrawerDescription`, `DrawerOverlay`, `DrawerFooter`, `DrawerHeader`, `DrawerTitle`, `DrawerTrigger`, `DrawerPortal`, `DrawerClose`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/drawer/index.ts).

[Official Drawer guide](https://www.shadcn-svelte.com/docs/components/drawer).
