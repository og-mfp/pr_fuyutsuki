<script module lang="ts">
    export const layout = {
        title: 'Log in to your account',
        description: 'Enter your email and password below to log in',
    };
</script>

<script lang="ts">
    import { Form, page } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import InputError from '@/components/InputError.svelte';
    import PasswordInput from '@/components/PasswordInput.svelte';
    import TextLink from '@/components/TextLink.svelte';
    import { Button } from '@/components/ui/button';
    import * as Alert from '@/components/ui/alert';
    import { Checkbox } from '@/components/ui/checkbox';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import { Spinner } from '@/components/ui/spinner';
    import { register } from '@/routes';
    import { store } from '@/routes/login';
    import { request } from '@/routes/password';
    import PasskeyVerify from '@/components/PasskeyVerify.svelte';

    let {
        status = '',
        canResetPassword,
        lockdownReason = null,
        maintenanceAnnouncements = [],
    }: {
        status?: string;
        canResetPassword: boolean;
        lockdownReason?: string | null;
        maintenanceAnnouncements?: { id: number; title: string; public_message: string; scheduled_start_at: string; scheduled_end_at: string }[];
    } = $props();
</script>

<AppHead title="Log in" />

{#if status}
    <div class="mb-4 text-center text-sm font-medium text-green-600">
        {status}
    </div>
{/if}

{#if lockdownReason}
    <Alert.Root variant="destructive" class="mb-4">
        <Alert.Title>Authentication lockdown</Alert.Title>
        <Alert.Description>{lockdownReason}</Alert.Description>
    </Alert.Root>
{/if}

{#each maintenanceAnnouncements as notice (notice.id)}
    <Alert.Root class="mb-4">
        <Alert.Title>Scheduled System Maintenance</Alert.Title>
        <Alert.Description>{notice.public_message} {new Date(notice.scheduled_start_at).toLocaleString()} to {new Date(notice.scheduled_end_at).toLocaleString()} ({Intl.DateTimeFormat().resolvedOptions().timeZone}). You can continue signing in until maintenance begins.</Alert.Description>
    </Alert.Root>
{/each}

<PasskeyVerify />

<Form
    {...store.form()}
    resetOnSuccess={['password']}
    class="flex flex-col gap-6"
>
    {#snippet children({ errors, processing })}
        <div class="grid gap-6">
            <div class="grid gap-2">
                <Label for="email">Email address</Label>
                <Input
                    id="email"
                    type="email"
                    name="email"
                    required
                    autocomplete="email"
                    placeholder="email@example.com"
                />
                <InputError message={errors.email} />
            </div>

            <div class="grid gap-2">
                <div class="flex items-center justify-between">
                    <Label for="password">Password</Label>
                    {#if canResetPassword}
                        <TextLink href={request()} class="text-sm">
                            Forgot your password?
                        </TextLink>
                    {/if}
                </div>
                <PasswordInput
                    id="password"
                    name="password"
                    required
                    autocomplete="current-password"
                    placeholder="Password"
                />
                <InputError message={errors.password} />
            </div>

            <div class="flex items-center justify-between">
                <Label for="remember" class="flex items-center space-x-3">
                    <Checkbox id="remember" name="remember" />
                    <span>Remember me</span>
                </Label>
            </div>

            <Button
                type="submit"
                class="mt-4 w-full"
                disabled={processing}
                data-test="login-button"
            >
                {#if processing}<Spinner />{/if}
                Log in
            </Button>
        </div>

        {#if page.props.canRegister}
            <div class="text-center text-sm text-muted-foreground">
                Don't have an account?
                <TextLink href={register()}>Sign up</TextLink>
            </div>
        {/if}
    {/snippet}
</Form>

<p class="text-center text-xs text-muted-foreground">v{page.props.appVersion}</p>
