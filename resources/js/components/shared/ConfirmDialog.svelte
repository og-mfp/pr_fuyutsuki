<script lang="ts">
    import * as AlertDialog from '@/components/ui/alert-dialog';
    import { Spinner } from '@/components/ui/spinner';

    type Props = {
        title: string;
        description?: string;
        confirmLabel?: string;
        cancelLabel?: string;
        variant?: 'default' | 'destructive';
        open?: boolean;
        processing?: boolean;
        disabled?: boolean;
        onConfirm: () => void | Promise<void>;
    };
    let { title, description, confirmLabel = 'Confirm', cancelLabel = 'Cancel', variant = 'default', open = $bindable(false), processing = false, disabled = false, onConfirm }: Props = $props();
    let submitting = $state(false);

    async function confirm() {
        if (submitting || processing || disabled) return;
        submitting = true;
        try {
            await onConfirm();
            open = false;
        } catch (error) {
            console.error('Confirmation failed', error);
        } finally {
            submitting = false;
        }
    }
</script>

<AlertDialog.Root bind:open>
    <AlertDialog.Content escapeKeydownBehavior={submitting || processing ? 'ignore' : 'close'}>
        <AlertDialog.Header>
            <AlertDialog.Title>{title}</AlertDialog.Title>
            {#if description}<AlertDialog.Description>{description}</AlertDialog.Description>{/if}
        </AlertDialog.Header>
        <AlertDialog.Footer>
            <AlertDialog.Cancel disabled={submitting || processing}>{cancelLabel}</AlertDialog.Cancel>
            <AlertDialog.Action {variant} disabled={disabled || processing || submitting} onclick={(event) => { event.preventDefault(); void confirm(); }}>
                {#if submitting || processing}<Spinner data-icon="inline-start" />{/if}
                {confirmLabel}
            </AlertDialog.Action>
        </AlertDialog.Footer>
    </AlertDialog.Content>
</AlertDialog.Root>
