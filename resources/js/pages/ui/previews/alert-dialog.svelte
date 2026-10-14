<script lang="ts">
    import * as AlertDialog from '@/components/ui/alert-dialog';
    import { Button } from '@/components/ui/button';
</script>

<AlertDialog.Root>
    <AlertDialog.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Open alert dialog</Button>{/snippet}</AlertDialog.Trigger>
    <AlertDialog.Content><AlertDialog.Header><AlertDialog.Title>Continue?</AlertDialog.Title><AlertDialog.Description>This is an alert dialog.</AlertDialog.Description></AlertDialog.Header><AlertDialog.Footer><AlertDialog.Cancel>Cancel</AlertDialog.Cancel><AlertDialog.Action>Continue</AlertDialog.Action></AlertDialog.Footer></AlertDialog.Content>
</AlertDialog.Root>
