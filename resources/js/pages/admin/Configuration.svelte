<script lang="ts">
    import { onDestroy } from 'svelte';
    import XIcon from '@lucide/svelte/icons/x';
    import { SaveIcon } from '@lucide/svelte';
    import { Form } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import { AspectRatio } from '@/components/ui/aspect-ratio';
    import { Button } from '@/components/ui/button';
    import * as Card from '@/components/ui/card';
    import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
    import * as Empty from '@/components/ui/empty';
    import * as Field from '@/components/ui/field';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
    import { Progress } from '@/components/ui/progress';
    import { Textarea } from '@/components/ui/textarea';
    import PasswordInput from '@/components/PasswordInput.svelte';

    type Value = string | number;
    let { settings }: { settings: Record<string, Record<string, Value>> } = $props();
    let category = $state('general');
    let values = $state<Record<string, Value>>({});
    let changed = $state(false);
    let passwordDialogOpen = $state(false);
    let previews = $state<Record<string, { name: string; url: string }>>({});
    let uploadValues = $state<Record<string, string>>({});
    const sensitive = $derived(category === 'authentication' || category === 'users');
    const labels: Record<string, string> = {
        general: 'General',
        authentication: 'Authentication', users: 'User management',
    };
    const choices: Record<string, string[]> = {
        'authentication.registration_mode': ['public', 'disabled'],
        'general.default_landing_page': ['welcome', 'dashboard'],
        'general.admin_theme': ['system', 'light', 'dark'],
    };
    const fieldLabels: Record<string, string> = {
        display_name: 'Application name',
        description: 'Meta description',
        logo: 'Logo',
        favicon: 'Favicon',
        support_contact: 'Support contact',
        default_landing_page: 'Default landing page',
        admin_theme: 'Administrative theme',
    };
    function selectImage(key: string, event: Event) {
        const file = (event.currentTarget as HTMLInputElement).files?.[0];
        if (!file) return;
        if (previews[key]) URL.revokeObjectURL(previews[key].url);
        previews[key] = { name: file.name, url: URL.createObjectURL(file) };
        changed = true;
    }
    function removeImage(key: string) {
        if (previews[key]) URL.revokeObjectURL(previews[key].url);
        delete previews[key];
        uploadValues[key] = '';
        values[key] = '';
        changed = true;
    }
    function clearUploads() {
        Object.values(previews).forEach(({ url }) => URL.revokeObjectURL(url));
        previews = {};
        uploadValues = {};
    }
    onDestroy(() => Object.values(previews).forEach(({ url }) => URL.revokeObjectURL(url)));
    function selectCategory(next: string) {
        if (changed && !confirm('Discard unsaved changes?')) return;
        clearUploads();
        category = next;
        values = { ...settings[next] };
        changed = false;
    }
    $effect(() => {
        if (!changed) values = { ...settings[category] };
    });
</script>

<AppHead title="Application configuration" />
    <div class="flex flex-col gap-6 p-4 md:p-6">
        <h1 class="text-2xl font-semibold">Application configuration</h1>
        <nav class="flex flex-wrap gap-2" aria-label="Configuration categories">
            {#each Object.keys(settings) as item}
                <Button type="button" variant={category === item ? 'default' : 'outline'} onclick={() => selectCategory(item)}>{labels[item] ?? item}</Button>
            {/each}
        </nav>
        <Form id="configuration-form" action={`/admin/configuration/${category}`} method="put" options={{ preserveScroll: true }} onSuccess={() => { changed = false; passwordDialogOpen = false; clearUploads(); }}>
            {#snippet children({ errors, processing, progress })}
                {#snippet imageSetting(key: 'logo' | 'favicon', label: string, ratio: number, accept: string)}
                    {@const preview = previews[key]}
                    {@const image = preview?.url ?? String(values[key] ?? '')}
                    <Field.Field data-invalid={!!errors[key]}>
                        <Field.Label for={key}>{label}</Field.Label>
                        {#if image}
                            <figure class="group relative w-full">
                                <Dialog>
                                    <DialogTrigger>
                                        {#snippet child({ props })}
                                            <Button {...props} variant="ghost" class="h-auto w-full cursor-zoom-in p-0" aria-label={`Enlarge ${label.toLowerCase()} preview`}>
                                                <AspectRatio ratio={ratio} class="w-full">
                                                    <img src={image} alt={`Preview of ${label}`} class="size-full w-full object-contain" />
                                                </AspectRatio>
                                            </Button>
                                        {/snippet}
                                    </DialogTrigger>
                                    <DialogContent class="sm:max-w-3xl">
                                        <DialogTitle>{label} preview</DialogTitle>
                                        <img src={image} alt={`Preview of ${label}`} class="max-h-[75vh] w-full object-contain" />
                                    </DialogContent>
                                </Dialog>
                                <Button type="button" variant="destructive" size="icon-sm" class="absolute right-2 top-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100" aria-label={`Remove ${label.toLowerCase()}`} onclick={() => removeImage(key)}>
                                    <XIcon aria-hidden="true" />
                                </Button>
                                <figcaption class="break-all text-sm text-muted-foreground">
                                    {preview ? 'Selected for upload' : 'Currently saved'}
                                </figcaption>
                            </figure>
                        {:else}
                            <AspectRatio ratio={ratio} class="w-full">
                                <Empty.Root class="h-full border">
                                    <Empty.Header>
                                        <Empty.Title>No {label.toLowerCase()} uploaded</Empty.Title>
                                        <Empty.Description>Select an image below to preview it.</Empty.Description>
                                    </Empty.Header>
                                </Empty.Root>
                            </AspectRatio>
                        {/if}
                        <Input id={key} name={key} type="file" accept={accept} bind:value={uploadValues[key]} aria-invalid={!!errors[key]} onchange={(event) => selectImage(key, event)} />
                        {#if !preview && !values[key] && settings.general[key]}
                            <input type="hidden" name={`remove_${key}`} value="1" />
                        {/if}
                        {#if errors[key]}<Field.Error>{errors[key]}</Field.Error>{/if}
                    </Field.Field>
                {/snippet}
                {#snippet textSetting(key: string, label: string)}
                    <Field.Field data-invalid={!!errors[key]}>
                        <Field.Label for={key}>{label}</Field.Label>
                        <Input id={key} name={key} value={values[key] ?? ''} aria-invalid={!!errors[key]} oninput={(event) => { values[key] = event.currentTarget.value; changed = true; }} />
                        {#if errors[key]}<Field.Error>{errors[key]}</Field.Error>{/if}
                    </Field.Field>
                {/snippet}
                {#snippet selectSetting(key: string, label: string, options: string[])}
                    <Field.Field data-invalid={!!errors[key]}>
                        <Field.Label for={key}>{label}</Field.Label>
                        <NativeSelect id={key} name={key} value={String(values[key] ?? '')} aria-invalid={!!errors[key]} onchange={(event) => { values[key] = event.currentTarget.value; changed = true; }} class="w-full">
                            {#each options as option}<NativeSelectOption value={option}>{option}</NativeSelectOption>{/each}
                        </NativeSelect>
                        {#if errors[key]}<Field.Error>{errors[key]}</Field.Error>{/if}
                    </Field.Field>
                {/snippet}
                {#snippet databaseSetting(key: string, value: Value)}
                    <Field.Field data-invalid={!!errors[key]}>
                        <Field.Label for={key}>{fieldLabels[key] ?? key.replaceAll('_', ' ')}</Field.Label>
                        {#if key === 'description'}
                            <Textarea id={key} name={key} rows={3} value={String(value)} aria-invalid={!!errors[key]} oninput={(event) => { values[key] = event.currentTarget.value; changed = true; }} />
                        {:else if choices[`${category}.${key}`]}
                            <NativeSelect id={key} name={key} value={String(value)} aria-invalid={!!errors[key]} onchange={(event) => { values[key] = event.currentTarget.value; changed = true; }} class="w-full">
                                {#each choices[`${category}.${key}`] as option}<NativeSelectOption value={option}>{option}</NativeSelectOption>{/each}
                            </NativeSelect>
                        {:else}
                            <Input id={key} name={key} type={key.includes('email') ? 'email' : key === 'reauthentication_minutes' ? 'number' : 'text'} value={value} aria-invalid={!!errors[key]} oninput={(event) => { values[key] = event.currentTarget.value; changed = true; }} />
                        {/if}
                        {#if errors[key]}<Field.Error>{errors[key]}</Field.Error>{/if}
                    </Field.Field>
                {/snippet}
                <div class="flex flex-col gap-6">
                    {#if category === 'general'}
                        <div class="columns-1 gap-6 md:columns-2">
                            <Card.Root class="mb-6 w-full break-inside-avoid">
                                <Card.Header>
                                    <Card.Title>Application</Card.Title>
                                    <Card.Description>Name and description shown across the app and in page metadata.</Card.Description>
                                </Card.Header>
                                <Card.Content>
                                    <Field.Group>
                                        {@render textSetting('display_name', 'Application name')}
                                        <Field.Field data-invalid={!!errors.description}>
                                            <Field.Label for="description">Meta description</Field.Label>
                                            <Textarea id="description" name="description" rows={3} value={String(values.description ?? '')} aria-invalid={!!errors.description} oninput={(event) => { values.description = event.currentTarget.value; changed = true; }} />
                                            {#if errors.description}<Field.Error>{errors.description}</Field.Error>{/if}
                                        </Field.Field>
                                    </Field.Group>
                                </Card.Content>
                            </Card.Root>
                            <Card.Root class="mb-6 w-full break-inside-avoid">
                                <Card.Header>
                                    <Card.Title>Branding</Card.Title>
                                    <Card.Description>Images shown in the app and browser tab.</Card.Description>
                                </Card.Header>
                                <Card.Content>
                                    <Field.Group>
                                        {@render imageSetting('logo', 'Logo', 2, 'image/png,image/jpeg,image/webp')}
                                        {@render imageSetting('favicon', 'Favicon', 2, 'image/png,image/x-icon')}
                                        {#if processing && (previews.logo || previews.favicon)}
                                            <div class="flex flex-col gap-2" role="status" aria-live="polite">
                                                <p class="text-sm">{progress?.percentage === 100 ? 'Upload complete; saving…' : `Uploading images: ${progress?.percentage ?? 0}%`}</p>
                                                <Progress value={progress?.percentage ?? 0} aria-label="Branding image upload progress" />
                                            </div>

                                        {/if}
                                    </Field.Group>
                                </Card.Content>
                            </Card.Root>
                            <Card.Root class="mb-6 w-full break-inside-avoid">
                                <Card.Header>
                                    <Card.Title>Support</Card.Title>
                                    <Card.Description>Contact information for people who need help.</Card.Description>
                                </Card.Header>
                                <Card.Content>
                                    <Field.Group>{@render textSetting('support_contact', 'Support contact')}</Field.Group>
                                </Card.Content>
                            </Card.Root>
                            <Card.Root class="mb-6 w-full break-inside-avoid">
                                <Card.Header>
                                    <Card.Title>Defaults</Card.Title>
                                    <Card.Description>Starting page and appearance for the application.</Card.Description>
                                </Card.Header>
                                <Card.Content>
                                    <Field.Group>
                                        {@render selectSetting('default_landing_page', 'Default landing page', choices['general.default_landing_page'])}
                                        {@render selectSetting('admin_theme', 'Administrative theme', choices['general.admin_theme'])}
                                    </Field.Group>
                                </Card.Content>
                            </Card.Root>
                        </div>
                    {:else}
                        <Field.Group>
                            {#each Object.entries(values) as [key, value]}
                                {@render databaseSetting(key, value)}
                            {/each}
                        </Field.Group>
                    {/if}
                    {#if changed}<p class="text-sm">Unsaved changes</p>{/if}
                    <Button type={sensitive ? 'button' : 'submit'} onclick={sensitive ? () => (passwordDialogOpen = true) : undefined} disabled={processing || !changed}><SaveIcon/> Save changes</Button>
                    {#if sensitive}
                        <Dialog bind:open={passwordDialogOpen}>
                          <DialogContent>
                            <div class="space-y-4">
                                <DialogTitle>Confirm change</DialogTitle>
                                <DialogDescription>Enter your current password to save these settings.</DialogDescription>
                                <div class="space-y-2">
                                    <Label for="current_password">Current password</Label>
                                    <PasswordInput id="current_password" name="current_password" form="configuration-form" autocomplete="current-password" required />
                                    {#if errors.current_password}<p class="text-sm text-destructive">{errors.current_password}</p>{/if}
                                </div>
                                <div class="flex justify-end gap-2">
                                    <Button type="button" variant="outline" onclick={() => (passwordDialogOpen = false)}>Cancel</Button>
                                    <Button type="submit" form="configuration-form" disabled={processing}>{processing ? 'Saving…' : 'Confirm and save'}</Button>
                                </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                    {/if}
                </div>
            {/snippet}
        </Form>
    </div>
