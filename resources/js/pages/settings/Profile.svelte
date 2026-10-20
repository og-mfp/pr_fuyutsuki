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
    import { Input } from '@/components/ui/input';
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
            <div class="grid gap-2">
                <Label for="name">Name</Label>
                <Input
                    id="name"
                    name="name"
                    class="mt-1 block w-full"
                    value={user.name}
                    required
                    autocomplete="name"
                    placeholder="Full name"
                />
                <InputError class="mt-2" message={errors.name} />
            </div>

            <div class="grid gap-2">
                <Label for="email">Email address</Label>
                <Input
                    id="email"
                    type="email"
                    name="email"
                    class="mt-1 block w-full"
                    value={user.email}
                    required
                    autocomplete="username"
                    placeholder="Email address"
                />
                <InputError class="mt-2" message={errors.email} />
            </div>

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
                <div class="grid gap-2">
                    <Label for="full_name">Full Name</Label>
                    <Input id="full_name" name="full_name" value={personalInformation.full_name} autocomplete="name" />
                    <InputError message={errors.full_name} />
                </div>
                <div class="grid gap-2">
                    <Label for="date_of_birth">Date of Birth</Label>
                    <Input id="date_of_birth" name="date_of_birth" type="date" value={personalInformation.date_of_birth} />
                    <InputError message={errors.date_of_birth} />
                </div>
                <div class="grid gap-2">
                    <Label for="address">Address</Label>
                    <Textarea id="address" name="address" value={personalInformation.address} autocomplete="street-address" />
                    <InputError message={errors.address} />
                </div>
                <div class="grid gap-2">
                    <Label for="primary_phone">Primary Phone Number</Label>
                    <Input id="primary_phone" name="primary_phone" type="tel" value={personalInformation.primary_phone} autocomplete="tel" />
                    <InputError message={errors.primary_phone} />
                </div>
                <div class="grid gap-2">
                    <Label for="secondary_phone">Secondary Phone Number</Label>
                    <Input id="secondary_phone" name="secondary_phone" type="tel" value={personalInformation.secondary_phone} />
                    <InputError message={errors.secondary_phone} />
                </div>
                <div class="flex items-center gap-4">
                    <Button type="submit" disabled={processing}>{processing ? 'Saving…' : 'Save personal information'}</Button>
                    {#if wasSuccessful}<p role="status" class="text-sm text-green-600 dark:text-green-500">Personal information saved.</p>{/if}
                </div>
            {/snippet}
        </Form>
    </section>
</div>

<DeleteUser />
