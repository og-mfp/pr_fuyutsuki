# Dialog

Use a dialog for a focused modal task. Import from `@/components/ui/dialog`.

```svelte
<script lang="ts">
    import { Button } from '@/components/ui/button';
    import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
</script>

<Dialog>
    <DialogTrigger>
        {#snippet child({ props })}
            <Button {...props}>Open dialog</Button>
        {/snippet}
    </DialogTrigger>
    <DialogContent>
        <DialogHeader>
            <DialogTitle>Archive project?</DialogTitle>
            <DialogDescription>The project will be hidden from the list.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
            <DialogClose>
                {#snippet child({ props })}<Button variant="outline" {...props}>Cancel</Button>{/snippet}
            </DialogClose>
            <Button variant="destructive">Archive</Button>
        </DialogFooter>
    </DialogContent>
</Dialog>
```

- `Dialog` supports `bind:open` for programmatic control. Include a title and description for accessible dialog context.
- `DialogContent` includes the portal, overlay, and close button by default. It accepts `showCloseButton={false}` if you supply another close control.
- The trigger/close `child` snippet forwards interaction props to `Button`. `resources/js/components/DeleteUser.svelte` shows a real form dialog.
- Exports: `Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose`, `DialogPortal`, `DialogOverlay`, plus short part aliases.
