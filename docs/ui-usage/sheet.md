# Sheet

Use a sheet for a panel that enters from an edge. Import from `@/components/ui/sheet`.

```svelte
<script lang="ts">
    import { Button } from '@/components/ui/button';
    import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetClose } from '@/components/ui/sheet';
</script>

<Sheet>
    <SheetTrigger>
        {#snippet child({ props })}<Button {...props}>Open filters</Button>{/snippet}
    </SheetTrigger>
    <SheetContent side="right">
        <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Choose which results to show.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
            <SheetClose>
                {#snippet child({ props })}<Button {...props}>Done</Button>{/snippet}
            </SheetClose>
        </SheetFooter>
    </SheetContent>
</Sheet>
```

- `Sheet` supports `bind:open`. `SheetContent` sides: `right` (default), `left`, `top`, `bottom`.
- `SheetContent` supplies its portal, overlay, and close button. Set `showCloseButton={false}` when providing your own close control. Include a title and description for accessible context.
- Exports: `Sheet`, `SheetTrigger`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetFooter`, `SheetClose`, `SheetPortal`, `SheetOverlay`, plus short part aliases.
