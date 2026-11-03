<script module lang="ts">
    import { edit } from '@/routes/profile';

    export const layout = {
        breadcrumbs: [
            {
                title: 'Profile settings',
                href: edit(),
            },
        ],
    };
</script>

<script lang="ts">
    import { Form, page } from '@inertiajs/svelte';
    import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
    import AppHead from '@/components/AppHead.svelte';
    import DeleteUser from '@/components/DeleteUser.svelte';
    import Heading from '@/components/Heading.svelte';
    import InputError from '@/components/InputError.svelte';
    import TextLink from '@/components/TextLink.svelte';
    import { Button } from '@/components/ui/button';
    import FormField from '@/components/shared/FormField.svelte';
    import { Label } from '@/components/ui/label';
    import { Textarea } from '@/components/ui/textarea';
    import { send } from '@/routes/verification';

    const user = $derived(page.props.auth.user);
    const personalInformation = $derived(page.props.personalInformation);
</script>

<AppHead title="Profile settings" />

<h1 class="sr-only">Profile settings</h1>

<div class="flex flex-col space-y-6">
            <Heading
        variant="small"
        title="Profile"
        description="Update your name and email address"
    />

    <Form
        {...ProfileController.update.form()}
        class="space-y-6"
        options={{ preserveScroll: true }}
    >
        {#snippet children({ errors, processing })}
            <FormField name="name" label="Name" value={user.name} required autocomplete="name" placeholder="Full name" error={errors.name} />
            <FormField name="email" label="Email address" type="email" value={user.email} required autocomplete="username" placeholder="Email address" error={errors.email} />
            <p class="-mt-4 text-sm text-muted-foreground">
                Email address {user.email_verified_at ? 'verified' : 'unverified'}.
            </p>
            <FormField name="current_password" label="Current password (required to change email)" type="password" autocomplete="current-password" error={errors.current_password} />

            {#if Boolean(page.props.mustVerifyEmail) && !user.email_verified_at}
                <div>
                    <p class="-mt-4 text-sm text-muted-foreground">
                        Your email address is unverified.
                        <TextLink href={send()} as="button">
                            Click here to re-send the verification email.
                        </TextLink>
                    </p>

                    {#if page.props.status === 'verification-link-sent'}
                        <div class="mt-2 text-sm font-medium text-green-600">
                            A new verification link has been sent to your email
                            address.
                        </div>
                    {/if}
                </div>
            {/if}

            <div class="flex items-center gap-4">
                <Button
                    type="submit"
                    disabled={processing}
                    data-test="update-profile-button">Save</Button
                >
            </div>
        {/snippet}
    </Form>

    <section class="space-y-6">
        <Heading
            variant="small"
            title="Personal Information"
            description="Manage your personal details"
        />
        <Form
            action="/settings/profile/personal-information"
            method="patch"
            class="space-y-6"
            options={{ preserveScroll: true }}
        >
            {#snippet children({ errors, processing, wasSuccessful })}
                <FormField name="full_name" label="Full Name" value={personalInformation.full_name} autocomplete="name" error={errors.full_name} />
                <FormField name="date_of_birth" label="Date of Birth" type="date" value={personalInformation.date_of_birth} error={errors.date_of_birth} />
                <div class="grid gap-2">
                    <Label for="address">Address</Label>
                    <Textarea id="address" name="address" value={personalInformation.address} autocomplete="street-address" />
                    <InputError message={errors.address} />
                </div>
                <FormField name="primary_phone" label="Primary Phone Number" type="tel" value={personalInformation.primary_phone} autocomplete="tel" error={errors.primary_phone} />
                <FormField name="secondary_phone" label="Secondary Phone Number" type="tel" value={personalInformation.secondary_phone} error={errors.secondary_phone} />
                <div class="flex items-center gap-4">
                    <Button type="submit" disabled={processing}>{processing ? 'Saving…' : 'Save personal information'}</Button>
                    {#if wasSuccessful}<p role="status" class="text-sm text-green-600 dark:text-green-500">Personal information saved.</p>{/if}
                </div>
            {/snippet}
        </Form>
    </section>


</div>

<DeleteUser />
