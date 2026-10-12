# Alert Dialog

Confirm a consequential action. Import from `@/components/ui/alert-dialog`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/alert-dialog';
    import { Button } from '@/components/ui/button';
</script>

<UI.Root>
    <UI.Trigger>
        {#snippet child({ props })}<Button variant="destructive" {...props}>Delete</Button>{/snippet}
    </UI.Trigger>
    <UI.Content>
        <UI.Header>
            <UI.Title>Delete project?</UI.Title>
            <UI.Description>This action cannot be undone.</UI.Description>
        </UI.Header>
        <UI.Footer><UI.Cancel>Cancel</UI.Cancel><UI.Action>Delete</UI.Action></UI.Footer>
    </UI.Content>
</UI.Root>
```

Put the actual server mutation in the action handler. Include both title and description for accessible context.

Named exports: `AlertDialog`, `AlertDialogTitle`, `AlertDialogAction`, `AlertDialogCancel`, `AlertDialogPortal`, `AlertDialogFooter`, `AlertDialogHeader`, `AlertDialogTrigger`, `AlertDialogOverlay`, `AlertDialogContent`, `AlertDialogDescription`, `AlertDialogMedia`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/alert-dialog/index.ts).

[Official Alert Dialog guide](https://www.shadcn-svelte.com/docs/components/alert-dialog).
