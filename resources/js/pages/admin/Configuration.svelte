<script lang="ts">
    import { onDestroy } from 'svelte';
    import XIcon from '@lucide/svelte/icons/x';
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
    import { cn } from '@/lib/utils';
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
    const uploads = ['logo', 'favicon'];
    const generalSections = [
        { title: 'Application', description: 'Name and description shown across the app and in page metadata.', fields: ['display_name', 'description'] },
        { title: 'Branding', description: 'Images shown in the app and browser tab.', fields: ['logo', 'favicon'] },
        { title: 'Support', description: 'Contact information for people who need help.', fields: ['support_contact'] },
        { title: 'Defaults', description: 'Starting page and appearance for the application.', fields: ['default_landing_page', 'admin_theme'] },
    ];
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
                {#snippet settingField(key: string, value: Value)}
                    <Field.Field data-invalid={!!errors[key]}>
                        <Field.Label for={key}>{fieldLabels[key] ?? key.replaceAll('_', ' ')}</Field.Label>
                        {#if category === 'general' && uploads.includes(key)}
                            {@const preview = previews[key]}
                            {@const image = preview?.url ?? String(value)}
                            {#if image}
                                <figure class={cn('group relative', key === 'logo' ? 'w-40' : 'w-20')}>
                                    <Dialog>
                                        <DialogTrigger>
                                            {#snippet child({ props })}
                                                <Button {...props} variant="ghost" class="h-auto w-full cursor-zoom-in p-0" aria-label={`Enlarge ${fieldLabels[key].toLowerCase()} preview`}>
                                                    <AspectRatio ratio={key === 'logo' ? 2 : 1}>
                                                        <img src={image} alt={`Preview of ${fieldLabels[key]}`} class="size-full object-contain" />
                                                    </AspectRatio>
                                                </Button>
                                            {/snippet}
                                        </DialogTrigger>
                                        <DialogContent class="sm:max-w-3xl">
                                            <DialogTitle>{fieldLabels[key]} preview</DialogTitle>
                                            <img src={image} alt={`Preview of ${fieldLabels[key]}`} class="max-h-[75vh] w-full object-contain" />
                                        </DialogContent>
                                    </Dialog>
                                    <Button type="button" variant="destructive" size="icon-sm" class="absolute right-2 top-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100" aria-label={`Remove ${fieldLabels[key].toLowerCase()}`} onclick={() => removeImage(key)}>
                                        <XIcon aria-hidden="true" />
                                    </Button>
                                    <figcaption class="break-all text-sm text-muted-foreground">
                                        {preview ? 'Selected for upload' : 'Currently saved'}
                                    </figcaption>
                                </figure>
                            {:else}
                                <div class="w-full max-w-sm">
                                    <AspectRatio ratio={key === 'logo' ? 2 : 1}>
                                        <Empty.Root class="h-full border">
                                            <Empty.Header>
                                                <Empty.Title>No {fieldLabels[key].toLowerCase()} uploaded</Empty.Title>
                                                <Empty.Description>Select an image below to preview it.</Empty.Description>
                                            </Empty.Header>
                                        </Empty.Root>
                                    </AspectRatio>
                                </div>
                            {/if}
                            <Input id={key} name={key} type="file" accept={key === 'logo' ? 'image/png,image/jpeg,image/webp' : 'image/png,image/x-icon'} bind:value={uploadValues[key]} aria-invalid={!!errors[key]} onchange={(event) => selectImage(key, event)} />
                            {#if !preview && !value && settings.general[key]}
                                <input type="hidden" name={`remove_${key}`} value="1" />
                            {/if}
                        {:else if key === 'description'}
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
                <div class="flex  flex-col gap-6">
                    {#if category === 'general'}
                        <div class="columns-1 gap-6 md:columns-2">
                            {#each generalSections as section}
                                <Card.Root class="mb-6 w-full break-inside-avoid">
                                    <Card.Header>
                                        <Card.Title>{section.title}</Card.Title>
                                        <Card.Description>{section.description}</Card.Description>
                                    </Card.Header>
                                    <Card.Content>
                                        <Field.Group>
                                            {#each section.fields as key}
                                                {@render settingField(key, values[key] ?? '')}
                                            {/each}
                                            {#if section.title === 'Branding' && processing && (previews.logo || previews.favicon)}
                                                <div class="flex flex-col gap-2" role="status" aria-live="polite">
                                                    <p class="text-sm">{progress?.percentage === 100 ? 'Upload complete; saving…' : `Uploading images: ${progress?.percentage ?? 0}%`}</p>
                                                    <Progress value={progress?.percentage ?? 0} aria-label="Branding image upload progress" />
                                                </div>
                                            {/if}
                                        </Field.Group>
                                    </Card.Content>
                                </Card.Root>
                            {/each}
                        </div>
                    {:else}
                        <Field.Group>
                            {#each Object.entries(values) as [key, value]}
                                {@render settingField(key, value)}
                            {/each}
                        </Field.Group>
                    {/if}
                    {#if changed}<p class="text-sm">Unsaved changes</p>{/if}
                    <Button type={sensitive ? 'button' : 'submit'} onclick={sensitive ? () => (passwordDialogOpen = true) : undefined} disabled={processing || !changed}>Save changes</Button>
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
