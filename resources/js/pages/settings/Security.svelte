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
    import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
    import AppHead from '@/components/AppHead.svelte';
    import Heading from '@/components/Heading.svelte';
    import InputError from '@/components/InputError.svelte';
    import PasswordInput from '@/components/PasswordInput.svelte';
    import SensitiveChangeChallenge from '@/components/features/SensitiveChangeChallenge.svelte';
    import { Button } from '@/components/ui/button';
    import { Label } from '@/components/ui/label';
    import ManageTwoFactor from '@/components/ManageTwoFactor.svelte';
    import ManagePasskeys from '@/components/ManagePasskeys.svelte';
    import type { Props as ManagePasskeysProps } from '@/components/ManagePasskeys.svelte';
    import { Spinner } from '@/components/ui/spinner';
    const canManageTwoFactor = $derived(Boolean(page.props.canManageTwoFactor));
    const requiresConfirmation = $derived(
        Boolean(page.props.requiresConfirmation),
    );
    const twoFactorEnabled = $derived(Boolean(page.props.twoFactorEnabled));
    const canManagePasskeys = $derived(Boolean(page.props.canManagePasskeys));
    let challenge = $state<{ authorize: (action: string, payload?: Record<string, string>, target?: string) => Promise<boolean> }>();
    let passwordForm = $state<{ submit: () => void }>();
    let passwordChallengeError = $state('');
    const authorize = (action: string, payload?: Record<string, string>, target?: string) => challenge?.authorize(action, payload, target) ?? Promise.resolve(false);
    const passkeys = $derived(
        (Array.isArray(page.props.passkeys)
            ? page.props.passkeys
            : []) as ManagePasskeysProps['passkeys'],
    );
    type TrustedDevice = { id: number; name: string; first_seen_at: string; last_seen_at: string };
    const trustedDevices = $derived((Array.isArray(page.props.trustedDevices) ? page.props.trustedDevices : []) as TrustedDevice[]);
    const securityDataLoaded = $derived(Boolean(page.props.passwordRules && page.props.passwordRequirements && Array.isArray(page.props.passkeys) && Array.isArray(page.props.trustedDevices) && page.props.canManagePasskeys !== undefined && page.props.canManageTwoFactor !== undefined));

    let newPassword = $state('');
    let { passwordRules = '', passwordRequirements = { min: 8, max: null, mixedCase: false, letters: true, numbers: true, symbols: false, uncompromised: false } }: {
        passwordRules: string;
        passwordRequirements: {
            min: number;
            max: number | null;
            mixedCase: boolean;
            letters: boolean;
            numbers: boolean;
            symbols: boolean;
            uncompromised: boolean;
        };
    } = $props();
    const passwordChecks = $derived([
        { label: `At least ${passwordRequirements.min} characters`, valid: Array.from(newPassword).length >= passwordRequirements.min },
        ...(passwordRequirements.max ? [{ label: `No more than ${passwordRequirements.max} characters`, valid: Array.from(newPassword).length <= passwordRequirements.max }] : []),
        ...(passwordRequirements.mixedCase
            ? [{ label: 'Uppercase and lowercase letters', valid: /\p{Ll}/u.test(newPassword) && /\p{Lu}/u.test(newPassword) }]
            : passwordRequirements.letters ? [{ label: 'At least one letter', valid: /\p{L}/u.test(newPassword) }] : []),
        ...(passwordRequirements.numbers ? [{ label: 'At least one number', valid: /\p{N}/u.test(newPassword) }] : []),
        ...(passwordRequirements.symbols ? [{ label: 'At least one symbol', valid: /[\p{Z}\p{S}\p{P}]/u.test(newPassword) }] : []),
    ]);

    async function savePassword(event: SubmitEvent) {
        event.preventDefault();
        passwordChallengeError = '';
        const form = document.getElementById('update-password-form');
        if (!(form instanceof HTMLFormElement) || !form.reportValidity()) return;
        const data = new FormData(form);
        if (await authorize('user-password.update', {
            current_password: String(data.get('current_password') ?? ''),
            password: String(data.get('password') ?? ''),
            password_confirmation: String(data.get('password_confirmation') ?? ''),
        })) passwordForm?.submit();
    }

    async function revokeDevice(id?: number) {
        const action = id === undefined ? 'security.trusted-devices.destroy-all' : 'security.trusted-devices.destroy';
        if (await authorize(action, {}, id === undefined ? '' : String(id))) {
            router.delete(id === undefined ? '/settings/security/trusted-devices' : `/settings/security/trusted-devices/${id}`, { preserveScroll: true });
        }
    }
</script>

<AppHead title="Security settings" />

{#if securityDataLoaded}
<h1 class="sr-only">Security settings</h1>

<div class="space-y-6">
    <Heading
        variant="small"
        title="Update password"
        description="Ensure your account is using a long, random password to stay secure"
    />

    <Form
        {...SecurityController.update.form()}
        bind:this={passwordForm}
        id="update-password-form"
        onsubmit={savePassword}
        class="space-y-6"
        options={{ preserveScroll: true }}
        resetOnSuccess
        resetOnError={['current_password', 'password', 'password_confirmation']}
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
                    required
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
                    required
                    oninput={(event) => {
                        newPassword = event.currentTarget.value;
                        passwordChallengeError = '';
                    }}
                />
                <ul class="list-disc space-y-1 pl-5 text-sm" aria-label="Password requirements">
                    {#each passwordChecks as rule (rule.label)}
                        <li class={rule.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'}>
                            {rule.label}
                            <span class="sr-only">{rule.valid ? ' — met' : ' — not met'}</span>
                        </li>
                    {/each}
                </ul>
                {#if passwordRequirements.uncompromised}
                    <p class="text-sm text-muted-foreground">Password breach status is checked when you save.</p>
                {/if}
                <InputError message={passwordChallengeError || errors.password} />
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
                    required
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
    {authorize}
/>

<ManagePasskeys {canManagePasskeys} {passkeys} {authorize} />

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
                    <Button type="button" variant="outline" onclick={() => revokeDevice(device.id)}>
                        Revoke
                    </Button>
                </li>
            {/each}
        </ul>
        <Button type="button" variant="destructive" onclick={() => revokeDevice()}>
            Revoke all trusted devices
        </Button>
    {:else}
        <p class="text-sm text-muted-foreground">No trusted devices yet.</p>
    {/if}
</section>
<SensitiveChangeChallenge
    bind:this={challenge}
    onPasswordValidationError={(message) => (passwordChallengeError = message)}
/>
{:else}
<div class="flex min-h-64 items-center justify-center">
    <Spinner aria-label="Loading security settings" class="size-7" />
</div>
{/if}
