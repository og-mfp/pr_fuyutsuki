<script lang="ts">
    import * as Dialog from '../../resources/js/components/ui/dialog/index.js';
    import * as AlertDialog from '../../resources/js/components/ui/alert-dialog/index.js';
    import * as Sheet from '../../resources/js/components/ui/sheet/index.js';
    import * as Drawer from '../../resources/js/components/ui/drawer/index.js';
    import ConfirmDialog from '../../resources/js/components/shared/ConfirmDialog.svelte';
    let confirming = $state(false);
    let completed = $state(0);
</script>

<Dialog.Root>
    <Dialog.Trigger>Open dialog</Dialog.Trigger>
    <Dialog.Content>
        <Dialog.Header><Dialog.Title>Dialog example</Dialog.Title><Dialog.Description>Viewport scrolling test.</Dialog.Description></Dialog.Header>
        <div style="height: 400px; flex-shrink: 0">Long content</div>
        <Dialog.Close>Done</Dialog.Close>
    </Dialog.Content>
</Dialog.Root>
<AlertDialog.Root>
    <AlertDialog.Trigger>Open alert</AlertDialog.Trigger>
    <AlertDialog.Content>
        <AlertDialog.Header><AlertDialog.Title>Alert example</AlertDialog.Title><AlertDialog.Description>Viewport scrolling test.</AlertDialog.Description></AlertDialog.Header>
        <div style="height: 400px; flex-shrink: 0">Long content</div>
        <AlertDialog.Footer><AlertDialog.Cancel>Cancel</AlertDialog.Cancel><AlertDialog.Action>Continue</AlertDialog.Action></AlertDialog.Footer>
    </AlertDialog.Content>
</AlertDialog.Root>
<Sheet.Root>
    <Sheet.Trigger>Open sheet</Sheet.Trigger>
    <Sheet.Content side="top">
        <Sheet.Header><Sheet.Title>Sheet example</Sheet.Title><Sheet.Description>Viewport scrolling test.</Sheet.Description></Sheet.Header>
        <div style="height: 400px; flex-shrink: 0">Long content</div>
        <Sheet.Close>Done</Sheet.Close>
    </Sheet.Content>
</Sheet.Root>
<Drawer.Root>
    <Drawer.Trigger>Open drawer</Drawer.Trigger>
    <Drawer.Content>
        <Drawer.Header><Drawer.Title>Drawer example</Drawer.Title><Drawer.Description>Animation test.</Drawer.Description></Drawer.Header>
        <Drawer.Close>Done</Drawer.Close>
    </Drawer.Content>
</Drawer.Root>
<button onclick={() => confirming = true}>Open confirmation</button>
<ConfirmDialog title="Confirm example" bind:open={confirming} onConfirm={async () => { await new Promise((resolve) => setTimeout(resolve, 1000)); completed += 1; }} />
<p role="status">Completed: {completed}</p>
