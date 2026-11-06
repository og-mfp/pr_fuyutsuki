<script lang="ts">
    import { useHttp } from '@inertiajs/svelte';
    import { Button } from '@/components/ui/button';
    import * as Dialog from '@/components/ui/dialog';
    import FormField from '@/components/shared/FormField.svelte';

    let { onPasswordValidationError }: { onPasswordValidationError?: (message: string) => void } = $props();
    type Challenge = { id: number | string; method: 'email' | 'mfa' };
    const begin = useHttp<{ action: string; payload: Record<string, string>; target: string }, Challenge>({
        action: '', payload: {}, target: '',
    });
    const confirm = useHttp<{ code: string; recovery_code: string }, null>({ code: '', recovery_code: '' });
    let open = $state(false);
    let challenge = $state<Challenge | null>(null);
    let recovery = $state(false);
    let error = $state('');
    let resolveChallenge: ((approved: boolean) => void) | undefined;

    function close(approved = false) {
        open = false;
        challenge = null;
        confirm.setStore({ code: '', recovery_code: '' });
        confirm.defaults();
        confirm.clearErrors();
        const resolve = resolveChallenge;
        resolveChallenge = undefined;
        resolve?.(approved);
    }

    export async function authorize(action: string, payload: Record<string, string> = {}, target = ''): Promise<boolean> {
        if (begin.processing || resolveChallenge) return false;
        begin.setStore({ action, payload, target });
        begin.clearErrors();
        error = '';
        recovery = false;

        try {
            const result = await begin.post('/settings/security-challenges');
            if (!result) {
                const passwordError = begin.errors['payload.password'];
                if (typeof passwordError === 'string') {
                    onPasswordValidationError?.(passwordError);
                    return false;
                }
                error = Object.values(begin.errors).flat().join(' ') || 'Unable to start the security check.';
                open = true;
                return false;
            }
            challenge = result;
            open = true;
            return new Promise<boolean>((resolve) => { resolveChallenge = resolve; });
        } catch {
            error = 'Unable to start the security check. Please try again.';
            open = true;
            return false;
        } finally {
            begin.setStore({ action: '', payload: {}, target: '' });
            begin.defaults();
        }
    }

    async function submit(event: SubmitEvent) {
        event.preventDefault();
        if (!challenge) return;
        error = '';
        try {
            await confirm.post(`/settings/security-challenges/${challenge.id}/confirm`);
            if (confirm.wasSuccessful) close(true);
        } catch {
            error = 'Unable to confirm this request. Please try again.';
        }
    }
</script>

<Dialog.Root {open} onOpenChange={(value) => { if (!value) close(); }}>
    <Dialog.Content>
        <Dialog.Header>
            <Dialog.Title>Confirm this security change</Dialog.Title>
            <Dialog.Description>
                {#if challenge?.method === 'email'}
                    Enter the code sent to your current email address.
                {:else if challenge?.method === 'mfa'}
                    Enter a code from your authenticator app or a recovery code.
                {:else}
                    The security check could not be started.
                {/if}
            </Dialog.Description>
        </Dialog.Header>
        {#if challenge}
            <form onsubmit={submit} class="flex flex-col gap-4">
                {#if challenge.method === 'mfa' && recovery}
                    <FormField name="recovery_code" label="Recovery code" value={confirm.recovery_code} oninput={(event) => (confirm.recovery_code = event.currentTarget.value)} autocomplete="off" required error={confirm.errors.recovery_code ?? confirm.errors.code} />
                {:else}
                    <FormField name="code" label={challenge.method === 'email' ? 'Email code' : 'Authenticator code'} value={confirm.code} oninput={(event) => (confirm.code = event.currentTarget.value)} autocomplete="one-time-code" required error={confirm.errors.code} />
                {/if}
                {#if challenge.method === 'mfa'}
                    <Button type="button" variant="link" onclick={() => { recovery = !recovery; confirm.setStore({ code: '', recovery_code: '' }); confirm.clearErrors(); }}>
                        {recovery ? 'Use an authenticator code' : 'Use a recovery code'}
                    </Button>
                {/if}
                {#if error}<p role="alert" class="text-sm text-destructive">{error}</p>{/if}
                <Dialog.Footer>
                    <Button type="button" variant="outline" onclick={() => close()}>Cancel</Button>
                    <Button type="submit" disabled={confirm.processing}>{confirm.processing ? 'Confirming…' : 'Confirm'}</Button>
                </Dialog.Footer>
            </form>
        {:else}
            {#if error}<p role="alert" class="text-sm text-destructive">{error}</p>{/if}
            <Dialog.Footer><Button type="button" variant="outline" onclick={() => close()}>Close</Button></Dialog.Footer>
        {/if}
    </Dialog.Content>
</Dialog.Root>
