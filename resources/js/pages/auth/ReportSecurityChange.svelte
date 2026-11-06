<script module lang="ts">
    export const layout = {
        title: 'Report a security change',
        description: 'Tell us if you did not request this account change.',
    };
</script>

<script lang="ts">
    import { Form } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import TextLink from '@/components/TextLink.svelte';
    import { Button } from '@/components/ui/button';
    import * as Alert from '@/components/ui/alert';

    let { id, token, action }: { id: number | string; token: string; action: string } = $props();
    const labels: Record<string, string> = {
        'profile.update': 'email change',
        'user-password.update': 'password change',
        'two-factor.enable': 'two-factor authentication change',
        'two-factor.confirm': 'two-factor authentication change',
        'two-factor.disable': 'two-factor authentication change',
        'two-factor.regenerate-recovery-codes': 'recovery code change',
        'passkey.store': 'passkey change',
        'passkey.destroy': 'passkey change',
        'security.trusted-devices.destroy': 'trusted device change',
        'security.trusted-devices.destroy-all': 'trusted device change',
    };
    const reportUrl = $derived(`/security-challenges/report/${encodeURIComponent(String(id))}/${encodeURIComponent(token)}`);
</script>

<AppHead title="Report a security change" />

<div class="flex flex-col gap-5">
    <Alert.Root>
        <Alert.Title>Was this you?</Alert.Title>
        <Alert.Description>
            If you did not request this account change, report it below.
            Pending changes will be canceled, your sessions and trusted devices will be revoked,
            and account recovery will be required.
        </Alert.Description>
    </Alert.Root>
    <p class="text-sm text-muted-foreground">Activity: {labels[action] ?? action}</p>
    <Form action={reportUrl} method="post">
        {#snippet children({ processing })}
            <Button type="submit" variant="destructive" disabled={processing} class="w-full">
                {processing ? 'Reporting…' : "It's not me"}
            </Button>
        {/snippet}
    </Form>
    <TextLink href="/login" class="text-center text-sm">Return to sign in</TextLink>
</div>
