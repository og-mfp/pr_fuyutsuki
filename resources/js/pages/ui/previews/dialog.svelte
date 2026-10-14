<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Dialog from '@/components/ui/dialog';
</script>

<div class="flex flex-wrap gap-2">
    <Dialog.Root>
        <Dialog.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Normal dialog</Button>{/snippet}</Dialog.Trigger>
        <Dialog.Content>
            <Dialog.Header><Dialog.Title>Normal dialog</Dialog.Title><Dialog.Description>Close it with the button, Escape key, or by clicking outside.</Dialog.Description></Dialog.Header>
            <Dialog.Footer showCloseButton />
        </Dialog.Content>
    </Dialog.Root>

    <Dialog.Root>
        <Dialog.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Static dialog</Button>{/snippet}</Dialog.Trigger>
        <Dialog.Content static>
            <Dialog.Header><Dialog.Title>Static dialog</Dialog.Title><Dialog.Description>Escape and outside clicks cannot close this dialog.</Dialog.Description></Dialog.Header>
            <Dialog.Footer showCloseButton />
        </Dialog.Content>
    </Dialog.Root>
</div>
