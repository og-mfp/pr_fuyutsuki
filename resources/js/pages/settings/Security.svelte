<script module lang="ts">
    import { edit } from '@/routes/security';

    export const layout = {
        breadcrumbs: [
            {
                title: 'Security settings',
                href: edit(),
            },
        ],
    };
</script>

<script lang="ts">
    import {
        Form ,
        page,
        router,
    } from '@inertiajs/svelte';
    import LockKeyhole from '@lucide/svelte/icons/lock-keyhole';
    import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
    import AppHead from '@/components/AppHead.svelte';
    import Heading from '@/components/Heading.svelte';
    import InputError from '@/components/InputError.svelte';
    import PasswordInput from '@/components/PasswordInput.svelte';
    import { Button } from '@/components/ui/button';
    import * as Dialog from '@/components/ui/dialog';
    import { Label } from '@/components/ui/label';
    import { store as confirmPassword } from '@/routes/password/confirm';
    import ManageTwoFactor from '@/components/ManageTwoFactor.svelte';
    import ManagePasskeys from '@/components/ManagePasskeys.svelte';
    import type { Props as ManagePasskeysProps } from '@/components/ManagePasskeys.svelte';
    const canManageTwoFactor = $derived(Boolean(page.props.canManageTwoFactor));
    const requiresConfirmation = $derived(
        Boolean(page.props.requiresConfirmation),
    );
    const twoFactorEnabled = $derived(Boolean(page.props.twoFactorEnabled));
    const canManagePasskeys = $derived(Boolean(page.props.canManagePasskeys));
    const passwordConfirmed = $derived(Boolean(page.props.passwordConfirmed));
    let confirmationOpen = $state(true);
    $effect(() => {
        confirmationOpen = !passwordConfirmed;
    });
    const passkeys = $derived(
        (Array.isArray(page.props.passkeys)
            ? page.props.passkeys
            : []) as ManagePasskeysProps['passkeys'],
    );
    type TrustedDevice = { id: number; name: string; first_seen_at: string; last_seen_at: string };
    const trustedDevices = $derived((Array.isArray(page.props.trustedDevices) ? page.props.trustedDevices : []) as TrustedDevice[]);

    let { passwordRules }: { passwordRules: string } = $props();
</script>

<AppHead title="Security settings" />

<Dialog.Root
    bind:open={confirmationOpen}
>
    <Dialog.Content showCloseButton={false}>
        <Dialog.Header>
            <Dialog.Title>Password Required</Dialog.Title>
            <Dialog.Description>
                Enter your password to open this section.
            </Dialog.Description>
        </Dialog.Header>
        {#if confirmationOpen}
            <Form
                {...confirmPassword.form()}
                resetOnSuccess
                resetOnError={['password']}
            >
                {#snippet children({ errors, processing })}
                    <div class="grid gap-2 pb-4">
                        <Label for="confirmation_password">Password</Label>
                        <PasswordInput
                            id="confirmation_password"
                            name="password"
                            autocomplete="current-password"
                            required
                        />
                        <InputError message={errors.password} />
                    </div>
                    <Dialog.Footer>
                        <Dialog.Close>
                            {#snippet child({ props })}
                                <Button {...props} variant="outline">Cancel</Button>
                            {/snippet}
                        </Dialog.Close>
                        <Button type="submit" disabled={processing}>
                            Confirm password
                        </Button>
                    </Dialog.Footer>
                {/snippet}
            </Form>
        {/if}
    </Dialog.Content>
</Dialog.Root>

{#if passwordConfirmed}
<h1 class="sr-only">Security settings</h1>

<div class="space-y-6">
    <Heading
        variant="small"
        title="Update password"
        description="Ensure your account is using a long, random password to stay secure"
    />

    <Form
        {...SecurityController.update.form()}
        class="space-y-6"
        options={{ preserveScroll: true }}
        resetOnSuccess
        resetOnError={['password', 'password_confirmation', 'current_password']}
    >
        {#snippet children({ errors, processing })}
            <div class="grid gap-2">
                <Label for="current_password">Current password</Label>
                <PasswordInput
                    id="current_password"
                    name="current_password"
                    class="mt-1 block w-full"
                    autocomplete="current-password"
                    placeholder="Current password"
                />
                <InputError message={errors.current_password} />
            </div>

            <div class="grid gap-2">
                <Label for="password">New password</Label>
                <PasswordInput
                    id="password"
                    name="password"
                    class="mt-1 block w-full"
                    autocomplete="new-password"
                    placeholder="New password"
                    passwordrules={passwordRules}
                />
                <InputError message={errors.password} />
            </div>

            <div class="grid gap-2">
                <Label for="password_confirmation">Confirm password</Label>
                <PasswordInput
                    id="password_confirmation"
                    name="password_confirmation"
                    class="mt-1 block w-full"
                    autocomplete="new-password"
                    placeholder="Confirm password"
                    passwordrules={passwordRules}
                />
                <InputError message={errors.password_confirmation} />
            </div>

            <div class="flex items-center gap-4">
                <Button
                    type="submit"
                    disabled={processing}
                    data-test="update-password-button"
                >
                    Save
                </Button>
            </div>
        {/snippet}
    </Form>
</div>

<ManageTwoFactor
    {canManageTwoFactor}
    {requiresConfirmation}
    {twoFactorEnabled}
/>

<ManagePasskeys {canManagePasskeys} {passkeys} />

<section class="space-y-4" aria-labelledby="trusted-devices-heading">
    <Heading variant="small" title="Trusted devices" description="Recognized browsers are lower risk during sign-in. Revoking trust does not end an active session." />
    <h2 id="trusted-devices-heading" class="sr-only">Trusted devices</h2>
    {#if trustedDevices.length}
        <ul class="divide-y rounded-lg border">
            {#each trustedDevices as device (device.id)}
                <li class="flex items-center justify-between gap-4 p-4">
                    <div class="min-w-0">
                        <p class="truncate font-medium">{device.name}</p>
                        <p class="text-sm text-muted-foreground">First seen {device.first_seen_at} · Last seen {device.last_seen_at}</p>
                    </div>
                    <Button type="button" variant="outline" onclick={() => router.delete(`/settings/security/trusted-devices/${device.id}`, { preserveScroll: true })}>
                        Revoke
                    </Button>
                </li>
            {/each}
        </ul>
        <Button type="button" variant="destructive" onclick={() => router.delete('/settings/security/trusted-devices', { preserveScroll: true })}>
            Revoke all trusted devices
        </Button>
    {:else}
        <p class="text-sm text-muted-foreground">No trusted devices yet.</p>
    {/if}
</section>
{:else}
<section class="flex flex-col items-center gap-4 py-10 text-center" aria-labelledby="security-locked-heading">
    <LockKeyhole aria-hidden="true" class="size-8 text-muted-foreground" />
    <h1 id="security-locked-heading" class="text-lg font-semibold">Security settings locked</h1>
    <p class="max-w-sm text-sm text-muted-foreground">Confirm your password to view and manage your security settings.</p>
    <Button type="button" onclick={() => (confirmationOpen = true)}>Unlock security settings</Button>
</section>
{/if}
