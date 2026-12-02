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
    import { Form, page, router } from '@inertiajs/svelte';
    import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
    import AppHead from '@/components/AppHead.svelte';
    import DeleteUser from '@/components/DeleteUser.svelte';
    import Heading from '@/components/Heading.svelte';
    import InputError from '@/components/InputError.svelte';
    import TextLink from '@/components/TextLink.svelte';
    import { Button } from '@/components/ui/button';
    import * as Dialog from '@/components/ui/dialog';
    import FormField from '@/components/shared/FormField.svelte';
    import { Label } from '@/components/ui/label';
    import { Textarea } from '@/components/ui/textarea';
    import AvatarEditor from '@/components/features/AvatarEditor.svelte';
    import SensitiveChangeChallenge from '@/components/features/SensitiveChangeChallenge.svelte';
    import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
    import { getInitials } from '@/lib/initials';
    import { send } from '@/routes/verification';
    import { Spinner } from '@/components/ui/spinner';

    const user = $derived(page.props.auth.user);
    const personalInformation = $derived(page.props.personalInformation);
    let passwordDialogOpen = $state(false);
    let avatarDialogOpen = $state(false);
    let avatarInput = $state<HTMLInputElement>();
    let selectedAvatar = $state<File>();
    let challenge = $state<{ authorize: (action: string, payload?: Record<string, string>, target?: string) => Promise<boolean> }>();
    let profileForm = $state<{ submit: () => void }>();

    async function saveProfile(event: SubmitEvent) {
        event.preventDefault();
        const form = document.getElementById('profile-update-form');
        if (!(form instanceof HTMLFormElement) || !form.reportValidity()) return;
        const data = new FormData(form);
        const payload = { name: String(data.get('name') ?? ''), email: String(data.get('email') ?? '') };
        if (payload.email === user.email) {
            if (passwordDialogOpen) profileForm?.submit();
            else passwordDialogOpen = true;
        } else if (await challenge?.authorize('profile.update', payload)) {
            profileForm?.submit();
        }
    }

    function uploadAvatar(blob: Blob): Promise<void> {
        return new Promise((resolve, reject) => router.post('/settings/profile/avatar', {
            avatar: new File([blob], 'avatar.webp', { type: 'image/webp' }),
        }, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                avatarDialogOpen = false;
                resolve();
            },
            onError: (errors) => reject(new Error(errors.avatar ?? 'The avatar could not be uploaded.')),
        }));
    }

    function selectAvatar(event: Event) {
        const input = event.currentTarget as HTMLInputElement;
        const file = input.files?.[0];
        input.value = '';
        if (!file) return;
        selectedAvatar = file;
        avatarDialogOpen = true;
    }
</script>

<AppHead title="Profile settings" />
{#if personalInformation}

<h1 class="sr-only">Profile settings</h1>

<div class="flex flex-col space-y-6">
            <Heading
        variant="small"
        title="Profile"
        description="Update your name and email address"
    />

    <section class="flex flex-wrap items-center gap-5" aria-label="Profile image">
        <Avatar class="size-20 overflow-hidden rounded-full">
            {#if user.avatar}<AvatarImage src={user.avatar} alt={user.name} />{/if}
            <AvatarFallback class="text-lg font-semibold">{getInitials(user.name)}</AvatarFallback>
        </Avatar>
        <div class="flex flex-wrap gap-2">
            <input bind:this={avatarInput} type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" aria-label="Choose profile image" onchange={selectAvatar} />
            <Button type="button" onclick={() => avatarInput?.click()}>{user.avatar ? 'Change image' : 'Upload image'}</Button>
            <Dialog.Root bind:open={avatarDialogOpen}>
                <Dialog.Content class="max-h-[90vh] overflow-y-auto">
                    <Dialog.Header>
                        <Dialog.Title>Profile image</Dialog.Title>
                        <Dialog.Description>Crop a JPEG, PNG, or WebP image. Maximum 2 MB and 1024 × 1024 pixels.</Dialog.Description>
                    </Dialog.Header>
                    {#if selectedAvatar}<AvatarEditor image={selectedAvatar} onSave={uploadAvatar} onCancel={() => avatarDialogOpen = false} />{/if}
                </Dialog.Content>
            </Dialog.Root>
            {#if user.avatar}
                <Button type="button" variant="outline" onclick={() => router.delete('/settings/profile/avatar', { preserveScroll: true })}>Remove image</Button>
            {/if}
        </div>
    </section>

    <Form
        {...ProfileController.update.form()}
        bind:this={profileForm}
        id="profile-update-form"
        onsubmit={saveProfile}
        class="space-y-6"
        options={{ preserveScroll: true }}
    >
        {#snippet children({ errors, processing })}
            <FormField name="name" label="Name" value={user.name} required autocomplete="name" placeholder="Full name" error={errors.name} />
            <FormField name="email" label="Email address" type="email" value={user.email} required autocomplete="username" placeholder="Email address" error={errors.email} />
            {#if user.email_verified_at}
                <p class="-mt-4 text-sm text-muted-foreground">
                    Email address is verified.
                </p>
            {:else}
                <p class="-mt-4 text-sm text-muted-foreground">
                    Email address is unverified.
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
            {/if}
            <div class="flex items-center gap-4">
                <Button
                    type="submit"
                    data-test="update-profile-button">Save</Button
                >
            </div>
            <Dialog.Root bind:open={passwordDialogOpen}>
                <Dialog.Content>
                    <Dialog.Header>
                        <Dialog.Title>Confirm your password</Dialog.Title>
                        <Dialog.Description>
                            Enter your current password to save profile changes.
                        </Dialog.Description>
                    </Dialog.Header>
                    <FormField name="current_password" label="Password" type="password" autocomplete="current-password" form="profile-update-form" required error={errors.current_password} />
                    <Dialog.Footer>
                        <Dialog.Close>
                            {#snippet child({ props })}
                                <Button {...props} variant="outline">Cancel</Button>
                            {/snippet}
                        </Dialog.Close>
                        <Button type="submit" form="profile-update-form" disabled={processing}>
                            {processing ? 'Saving…' : 'Confirm and save'}
                        </Button>
                    </Dialog.Footer>
                </Dialog.Content>
            </Dialog.Root>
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

<SensitiveChangeChallenge bind:this={challenge} />

<DeleteUser />
{:else}
<div class="flex min-h-64 items-center justify-center p-4">
    <Spinner aria-label="Loading profile settings" class="size-7" />
</div>
{/if}
