<script lang="ts">
    import { onDestroy } from 'svelte';
    import XIcon from '@lucide/svelte/icons/x';
    import UploadIcon from '@lucide/svelte/icons/upload';
    import { SaveIcon } from '@lucide/svelte';
    import { Form } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import PageHeader from '@/components/shared/PageHeader.svelte';
    import { AspectRatio } from '@/components/ui/aspect-ratio';
    import { Button } from '@/components/ui/button';
    import * as Card from '@/components/ui/card';
    import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
    import * as Empty from '@/components/ui/empty';
    import * as Field from '@/components/ui/field';
    import * as ButtonGroup from '@/components/ui/button-group';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import * as Select from '@/components/ui/select';
    import { Progress } from '@/components/ui/progress';
    import { Spinner } from '@/components/ui/spinner';
    import { Textarea } from '@/components/ui/textarea';
    import PasswordInput from '@/components/PasswordInput.svelte';

    type Value = string | number | boolean;
    let { settings, timezones, minimumPasswordLength, health }: { settings: Record<string, Record<string, Value>>; timezones: string[]; minimumPasswordLength: number; health: { application: string; database: string; cache: string; queue: string; maintenance: { active: boolean | null; driver: string; store: string; reason: string | null; activated_at: string | null; actor: string | null } } } = $props();
    let category = $state('general');
    let values = $state<Record<string, Value>>({});
    let changed = $state(false);
    let passwordDialogOpen = $state(false);
    let passwordConfirmedUntil = $state(0);
    let emergencyAction = $state<'logout' | 'lockdown' | 'unlock' | null>(null);
    let previews = $state<Record<string, { name: string; url: string }>>({});
    let uploadValues = $state<Record<string, string>>({});
    let testEmail = $state('');
    const sensitive = $derived(category === 'authentication' || category === 'users' || category === 'health_maintenance');
    const labels: Record<string, string> = {
        general: 'General',
        authentication: 'Authentication & Security', users: 'User management', localization: 'Localization', notifications: 'Notifications', health_maintenance: 'Health & Maintenance',
    };
    const choices: Record<string, string[]> = {
        'general.default_landing_page': ['welcome', 'dashboard'],
        'general.admin_theme': ['system', 'light', 'dark'],
        'localization.language': ['en', 'id'],
        'localization.date_format': ['Y-m-d', 'd/m/Y', 'm/d/Y'],
        'localization.time_format': ['H:i', 'h:i A'],
        'localization.number_format': ['1,234.56', '1.234,56', '1 234,56'],
        'localization.currency_display': ['symbol', 'code'],
    };
    const timezoneOptions = $derived(
        [...new Set(['UTC', ...timezones])].map((timezone) => ({ value: timezone, label: timezone })),
    );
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
        <PageHeader title="Application configuration" />
        <nav aria-label="Configuration categories">
            <ButtonGroup.Root>
            {#each Object.keys(settings) as item}
                <Button type="button" variant={category === item ? 'default' : 'outline'} onclick={() => selectCategory(item)}>{labels[item] ?? item}</Button>
            {/each}
            </ButtonGroup.Root>
        </nav>
        <Form id="configuration-form" action={`/admin/configuration/${category}`} method="put" novalidate options={{ preserveScroll: true }} onSuccess={() => { if (passwordDialogOpen) passwordConfirmedUntil = Date.now() + Number(values.reauthentication_minutes ?? settings.authentication.reauthentication_minutes) * 60000; changed = false; passwordDialogOpen = false; clearUploads(); }}>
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
                        <Input id={key} name={key} type="file" accept={accept} class="sr-only" bind:value={uploadValues[key]} aria-invalid={!!errors[key]} onchange={(event) => selectImage(key, event)} />
                        <Button type="button" variant="outline" disabled={processing && !!preview} aria-describedby={errors[key] ? `${key}-error` : undefined} onclick={() => document.getElementById(key)?.click()}>
                            {#if processing && preview}<Spinner aria-label={`Uploading ${label.toLowerCase()}`} />{:else}<UploadIcon aria-hidden="true" />{/if}
                            {preview ? preview.name : `Upload ${label.toLowerCase()}`}
                        </Button>
                        {#if !preview && !values[key] && settings.general[key]}
                            <input type="hidden" name={`remove_${key}`} value="1" />
                        {/if}
                        {#if errors[key]}<Field.Error>{errors[key]}</Field.Error>{/if}
                    </Field.Field>
                {/snippet}
                {#snippet securitySelect(key: string, label: string, options: [string, string][])}
                    <Field.Field data-invalid={!!errors[key]}>
                        <Field.Label for={key}>{label}</Field.Label>
                        <Select.Root type="single" name={key} items={options.map(([value, label]) => ({ value, label }))} value={typeof values[key] === 'boolean' ? (values[key] ? '1' : '0') : String(values[key] ?? '')} onValueChange={(value) => { values[key] = value; changed = true; }}>
                            <Select.Trigger id={key} class="w-full" aria-invalid={!!errors[key]}><Select.Value placeholder="Select an option" /></Select.Trigger>
                            <Select.Content><Select.Group>
                                {#each options as [value, text]}<Select.Item {value} label={text}>{text}</Select.Item>{/each}
                            </Select.Group></Select.Content>
                        </Select.Root>
                        {#if errors[key]}<Field.Error>{errors[key]}</Field.Error>{/if}
                    </Field.Field>
                {/snippet}
                {#snippet securityNumber(key: string, label: string, min: number, max: number, description: string)}
                    <Field.Field data-invalid={!!errors[key]}>
                        <Field.Label for={key}>{label}</Field.Label>
                        <Input id={key} name={key} type="number" min={min} max={max} value={values[key] ?? ''} aria-invalid={!!errors[key]} oninput={(event) => { values[key] = event.currentTarget.value; changed = true; }} />
                        <Field.Description>{description}</Field.Description>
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
                                        <Field.Field data-invalid={!!errors.display_name}>
                                            <Field.Label for="display_name">Application name</Field.Label>
                                            <Input id="display_name" name="display_name" value={values.display_name ?? ''} aria-invalid={!!errors.display_name} oninput={(event) => { values.display_name = event.currentTarget.value; changed = true; }} />
                                            {#if errors.display_name}<Field.Error>{errors.display_name}</Field.Error>{/if}
                                        </Field.Field>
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
                                    <Field.Group>
                                        <Field.Field data-invalid={!!errors.support_contact}>
                                            <Field.Label for="support_contact">Support contact</Field.Label>
                                            <Input id="support_contact" disabled name="support_contact" value={values.support_contact ?? ''} aria-invalid={!!errors.support_contact} oninput={(event) => { values.support_contact = event.currentTarget.value; changed = true; }} />
                                            {#if errors.support_contact}<Field.Error>{errors.support_contact}</Field.Error>{/if}
                                            <Field.Description>* For now this input is disabled</Field.Description>
                                        </Field.Field>
                                    </Field.Group>
                                </Card.Content>
                            </Card.Root>
                            <Card.Root class="mb-6 w-full break-inside-avoid">
                                <Card.Header>
                                    <Card.Title>Defaults</Card.Title>
                                    <Card.Description>Starting page and appearance for the application.</Card.Description>
                                </Card.Header>
                                <Card.Content>
                                    <Field.Group>
                                        <Field.Field data-invalid={!!errors.default_landing_page}>
                                            <Field.Label for="default_landing_page">Default landing page</Field.Label>
                                            <Select.Root type="single" name="default_landing_page" items={choices['general.default_landing_page'].map((value) => ({ value, label: value }))} value={String(values.default_landing_page ?? '')} onValueChange={(value) => { values.default_landing_page = value; changed = true; }}><Select.Trigger id="default_landing_page" class="w-full" aria-invalid={!!errors.default_landing_page}><Select.Value placeholder="Select an option" /></Select.Trigger><Select.Content><Select.Group>
                                                {#each choices['general.default_landing_page'] as option}<Select.Item value={option} label={option}>{option}</Select.Item>{/each}
                                            </Select.Group></Select.Content></Select.Root>
                                            {#if errors.default_landing_page}<Field.Error>{errors.default_landing_page}</Field.Error>{/if}
                                        </Field.Field>
                                        <Field.Field data-invalid={!!errors.admin_theme}>
                                            <Field.Label for="admin_theme">Administrative theme</Field.Label>
                                            <Select.Root type="single" name="admin_theme" items={choices['general.admin_theme'].map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))} value={String(values.admin_theme ?? '')} onValueChange={(value) => { values.admin_theme = value; changed = true; }}><Select.Trigger id="admin_theme" class="w-full" aria-invalid={!!errors.admin_theme}><Select.Value placeholder="Select an option" /></Select.Trigger><Select.Content><Select.Group>
                                                {#each choices['general.admin_theme'] as option}<Select.Item value={option} label={option[0].toUpperCase() + option.slice(1)}>{option[0].toUpperCase() + option.slice(1)}</Select.Item>{/each}
                                            </Select.Group></Select.Content></Select.Root>
                                            {#if errors.admin_theme}<Field.Error>{errors.admin_theme}</Field.Error>{/if}
                                        </Field.Field>
                                    </Field.Group>
                                </Card.Content>
                            </Card.Root>
                        </div>
                    {:else if category === 'authentication'}
                        <div class="grid gap-6 md:grid-cols-2">
                            <Card.Root>
                                <Card.Header><Card.Title>MFA</Card.Title><Card.Description>Control two-factor authentication for account access.</Card.Description></Card.Header>
                                <Card.Content><Field.Group>
                                    {@render securitySelect('mfa_enabled', 'MFA', [['1', 'Enabled'], ['0', 'Disabled']])}
                                    {@render securitySelect('mfa_requirement', 'MFA requirements', [['optional', 'Optional'], ['required', 'Required for all accounts']])}
                                </Field.Group></Card.Content>
                            </Card.Root>
                            <Card.Root>
                                <Card.Header><Card.Title>Password</Card.Title><Card.Description>Set password strength and reset link lifetime.</Card.Description></Card.Header>
                                <Card.Content><Field.Group>
                                    {@render securitySelect('password_policy', 'Password policy', [['standard', 'Minimum length'], ['strong', 'Mixed case, number, symbol, and breach check']])}
                                    {@render securityNumber('password_min_length', 'Minimum password length', minimumPasswordLength, 128, 'Characters required for new passwords.')}
                                    {@render securityNumber('password_reset_expiration_minutes', 'Password reset expiration', 1, 1440, 'Minutes before a reset link expires.')}
                                </Field.Group></Card.Content>
                            </Card.Root>
                            <Card.Root class="md:col-span-2">
                                <Card.Header><Card.Title>Authentication</Card.Title><Card.Description>Control login, registration, and confirmation rules.</Card.Description></Card.Header>
                                <Card.Content><Field.Group>
                                    <div class="grid gap-4 sm:grid-cols-2">
                                        {@render securityNumber('login_max_attempts', 'Login throttling policy', 1, 100, 'Allowed attempts per email and IP address.')}
                                        {@render securityNumber('account_lockout_minutes', 'Account lockout duration', 1, 1440, 'Minutes until another login attempt is allowed.')}
                                        {@render securityNumber('ip_login_threshold', 'IP login requests', 20, 300, 'Maximum login requests per minute from one source.')}
                                        {@render securityNumber('account_failure_threshold', 'Account failures', 5, 100, 'Failures across IPs before this becomes a risk signal.')}
                                        {@render securityNumber('risk_window_minutes', 'Risk window', 5, 60, 'Minutes of recent failure evidence.')}
                                    </div>
                                    {@render securityNumber('reauthentication_minutes', 'Reauthentication for sensitive configuration changes', 0, 120, 'Minutes a password confirmation remains valid; 0 requires it on every save.')}
                                </Field.Group></Card.Content>
                            </Card.Root>
                            <Card.Root class="md:col-span-2">
                                <Card.Header><Card.Title>Adaptive security</Card.Title><Card.Description>Evaluate sign-in risk before creating a session.</Card.Description></Card.Header>
                                <Card.Content><Field.Group>
                                    {@render securitySelect('risk_mode', 'Risk mode', [['monitor', 'Monitor only'], ['enforce', 'Enforce']])}
                                    {@render securitySelect('risk_step_up', 'Risk challenges', [['0', 'Disabled'], ['1', 'Enabled']])}
                                    {@render securityNumber('medium_risk_threshold', 'Medium risk score', 20, 60, 'Score that requires an enrolled second factor when enforcement is enabled.')}
                                    {@render securityNumber('high_risk_threshold', 'High risk score', 61, 100, 'Score that temporarily restricts password sign-in.')}
                                    {@render securitySelect('trusted_devices_enabled', 'Recognize devices', [['1', 'Enabled'], ['0', 'Disabled']])}
                                    {@render securityNumber('trusted_device_days', 'Device expiration', 1, 90, 'Days before browser trust expires.')}
                                    {@render securitySelect('browser_signals', 'Browser consistency signal', [['0', 'Disabled'], ['1', 'Enabled']])}
                                </Field.Group></Card.Content>
                            </Card.Root>
                            <Card.Root class="md:col-span-2">
                                <Card.Header><Card.Title>Session management</Card.Title><Card.Description>Set the idle lifetime and limit accounts to one active session.</Card.Description></Card.Header>
                                <Card.Content><Field.Group>
                                    {@render securityNumber('session_idle_timeout_minutes', 'Session idle timeout', 1, 10080, 'Minutes without activity before a session expires.')}
                                    {@render securitySelect('concurrent_sessions', 'Concurrent-session restriction', [['1', 'Enabled'], ['0', 'Disabled']])}
                                </Field.Group></Card.Content>
                            </Card.Root>
                            <Card.Root class="md:col-span-2">
                                <Card.Header><Card.Title>Emergency</Card.Title><Card.Description>Super administrator accounts retain access during these actions.</Card.Description></Card.Header>
                                <Card.Content class="flex flex-wrap gap-3">
                                    <Button type="button" variant="destructive" onclick={() => (emergencyAction = 'logout')}>Log out all other accounts</Button>
                                    <Button type="button" variant={settings.authentication.authentication_lockdown ? 'outline' : 'destructive'} onclick={() => (emergencyAction = settings.authentication.authentication_lockdown ? 'unlock' : 'lockdown')}>
                                        {settings.authentication.authentication_lockdown ? 'End authentication lockdown' : 'Log out all account and engage lockdown mode'}
                                    </Button>
                                </Card.Content>
                            </Card.Root>
                        </div>
                    {:else if category === 'users'}
                        <Card.Root>
                            <Card.Header><Card.Title>Registration</Card.Title><Card.Description>Control how accounts are created and activated.</Card.Description></Card.Header>
                            <Card.Content><Field.Group>
                                {@render securitySelect('registration_mode', 'Registration mode', [['public', 'Public'], ['invitation_only', 'Invitation Only'], ['administrator_created', 'Administrator Created']])}
                                {@render securitySelect('registration_approval_required', 'Registration approval', [['1', 'Administrator approval required'], ['0', 'No approval required']])}
                                {@render securitySelect('email_confirmation_required', 'Email verification', [['1', 'Required'], ['0', 'Not required']])}
                                {@render securityNumber('inactivity_warning_threshold_days', 'Inactive account warning threshold', 1, 3650, 'Days of inactivity before an account warning.')}
                                <Field.Field data-invalid={!!errors.default_role}>
                                    <Field.Label for="default_role">Default role</Field.Label>
                                    <Input id="default_role" name="default_role" value={values.default_role ?? ''} aria-invalid={!!errors.default_role} oninput={(event) => { values.default_role = event.currentTarget.value; changed = true; }} />
                                    {#if errors.default_role}<Field.Error>{errors.default_role}</Field.Error>{/if}
                                </Field.Field>
                            </Field.Group></Card.Content>
                        </Card.Root>
                    {:else if category === 'localization'}
                        <div class="columns-1 gap-6 md:columns-2">
                            <Card.Root class="mb-6 w-full break-inside-avoid">
                                <Card.Header><Card.Title>Language management</Card.Title><Card.Description>Choose the language used by the system.</Card.Description></Card.Header>
                                <Card.Content><Field.Field data-invalid={!!errors.language}>
                                    <Field.Label for="language">System language</Field.Label>
                                    <Select.Root type="single" name="language" items={[{ value: 'en', label: 'English' }, { value: 'id', label: 'Bahasa Indonesia' }]} value={String(values.language ?? '')} onValueChange={(value) => { values.language = value; changed = true; }}><Select.Trigger id="language" class="w-full" aria-invalid={!!errors.language}><Select.Value placeholder="Select an option" /></Select.Trigger><Select.Content><Select.Group>
                                        <Select.Item value="en" label="English">English</Select.Item><Select.Item value="id" label="Bahasa Indonesia">Bahasa Indonesia</Select.Item>
                                    </Select.Group></Select.Content></Select.Root>
                                    {#if errors.language}<Field.Error>{errors.language}</Field.Error>{/if}
                                    </Field.Field>
                                </Card.Content>
                            </Card.Root>
                            <Card.Root>
                                <Card.Header><Card.Title>Date and time</Card.Title><Card.Description>Set the system timezone and display formats.</Card.Description></Card.Header>
                                <Card.Content><Field.Group>
                                    <Field.Field data-invalid={!!errors.timezone}>
                                        <Field.Label for="timezone">Timezone</Field.Label>
                                        <Select.Searchable
                                            id="timezone"
                                            options={timezoneOptions}
                                            value={String(values.timezone ?? '')}
                                            onValueChange={(value) => { values.timezone = value; changed = true; }}
                                            name="timezone"
                                            placeholder="Select a timezone"
                                            searchPlaceholder="Search timezones"
                                            aria-invalid={!!errors.timezone}
                                        />
                                        {#if errors.timezone}<Field.Error>{errors.timezone}</Field.Error>{/if}
                                    </Field.Field>
                                    <div class="grid grid-cols-2 gap-2">
                                        {#each [['date_format', 'Date format'], ['time_format', 'Time format']] as [key, label]}
                                        <Field.Field data-invalid={!!errors[key]}>
                                            <Field.Label for={key}>{label}</Field.Label>
                                            <Select.Root type="single" name={key} items={choices[`localization.${key}`].map((value) => ({ value, label: value }))} value={String(values[key] ?? '')} onValueChange={(value) => { values[key] = value; changed = true; }}>
                                                <Select.Trigger id={key} class="w-full" aria-invalid={!!errors[key]}><Select.Value placeholder="Select an option" /></Select.Trigger><Select.Content><Select.Group>
                                                    {#each choices[`localization.${key}`] as option}<Select.Item value={option} label={option}>{option}</Select.Item>{/each}
                                                </Select.Group></Select.Content>
                                            </Select.Root>
                                            {#if errors[key]}<Field.Error>{errors[key]}</Field.Error>{/if}
                                        </Field.Field>
                                        {/each}
                                    </div>
                                </Field.Group></Card.Content>
                            </Card.Root>
                            <Card.Root>
                                <Card.Header><Card.Title>Numbers and currency</Card.Title><Card.Description>Choose number separators and currency display.</Card.Description></Card.Header>
                                <Card.Content><Field.Group>
                                    {#each [['number_format', 'Number format'], ['currency_display', 'Currency display']] as [key, label]}
                                        <Field.Field data-invalid={!!errors[key]}>
                                            <Field.Label for={key}>{label}</Field.Label>
                                            <Select.Root type="single" name={key} items={choices[`localization.${key}`].map((value) => ({ value, label: key === 'currency_display' && value === 'symbol' ? 'Symbol' : key === 'currency_display' ? 'Code' : value }))} value={String(values[key] ?? '')} onValueChange={(value) => { values[key] = value; changed = true; }}>
                                                <Select.Trigger id={key} class="w-full" aria-invalid={!!errors[key]}><Select.Value placeholder="Select an option" /></Select.Trigger><Select.Content><Select.Group>
                                                    {#each choices[`localization.${key}`] as option}<Select.Item value={option} label={key === 'currency_display' && option === 'symbol' ? 'Symbol' : key === 'currency_display' ? 'Code' : option}>{key === 'currency_display' && option === 'symbol' ? 'Symbol' : key === 'currency_display' ? 'Code' : option}</Select.Item>{/each}
                                                </Select.Group></Select.Content>
                                            </Select.Root>
                                            {#if errors[key]}<Field.Error>{errors[key]}</Field.Error>{/if}
                                        </Field.Field>
                                    {/each}
                                    <Field.Field data-invalid={!!errors.currency}>
                                        <Field.Label for="currency">Currency code</Field.Label>
                                        <Input id="currency" name="currency" value={String(values.currency ?? '')} maxlength={3} aria-invalid={!!errors.currency} oninput={(event) => { values.currency = event.currentTarget.value.toUpperCase(); changed = true; }} />
                                        {#if errors.currency}<Field.Error>{errors.currency}</Field.Error>{/if}
                                    </Field.Field>
                                </Field.Group></Card.Content>
                            </Card.Root>
                        </div>
                    {:else if category === 'notifications'}
                        <div class="grid gap-6 md:grid-cols-2">
                            <Card.Root>
                                <Card.Header><Card.Title>Email identity</Card.Title><Card.Description>SMTP host and credentials stay in deployment configuration.</Card.Description></Card.Header>
                                <Card.Content><Field.Group>
                                    <Field.Field data-invalid={!!errors.sender_name}><Field.Label for="sender_name">Sender display name</Field.Label><Input id="sender_name" name="sender_name" value={String(values.sender_name ?? '')} aria-invalid={!!errors.sender_name} oninput={(event) => { values.sender_name = event.currentTarget.value; changed = true; }} />{#if errors.sender_name}<Field.Error>{errors.sender_name}</Field.Error>{/if}</Field.Field>
                                    <Field.Field data-invalid={!!errors.reply_to}><Field.Label for="reply_to">Reply-to address</Field.Label><Input id="reply_to" name="reply_to" type="email" value={String(values.reply_to ?? '')} aria-invalid={!!errors.reply_to} oninput={(event) => { values.reply_to = event.currentTarget.value; changed = true; }} />{#if errors.reply_to}<Field.Error>{errors.reply_to}</Field.Error>{/if}</Field.Field>
                                </Field.Group></Card.Content>
                            </Card.Root>
                            <Card.Root>
                                <Card.Header><Card.Title>Notification preferences</Card.Title><Card.Description>System defaults for application email notifications.</Card.Description></Card.Header>
                                <Card.Content><Field.Group>
                                    {@render securitySelect('default_enabled', 'Email notifications', [['1', 'Enabled by default'], ['0', 'Disabled by default']])}
                                    {@render securitySelect('security_enabled', 'Account security notifications', [['1', 'Enabled'], ['0', 'Disabled']])}
                                </Field.Group></Card.Content>
                            </Card.Root>
                            <Card.Root class="md:col-span-2">
                                <Card.Header><Card.Title>Notification template</Card.Title><Card.Description>Default subject and plain text used for the test notification.</Card.Description></Card.Header>
                                <Card.Content><Field.Group>
                                    <Field.Field data-invalid={!!errors.template_subject}><Field.Label for="template_subject">Subject</Field.Label><Input id="template_subject" name="template_subject" value={String(values.template_subject ?? '')} aria-invalid={!!errors.template_subject} oninput={(event) => { values.template_subject = event.currentTarget.value; changed = true; }} />{#if errors.template_subject}<Field.Error>{errors.template_subject}</Field.Error>{/if}</Field.Field>
                                    <Field.Field data-invalid={!!errors.template_body}><Field.Label for="template_body">Message</Field.Label><Textarea id="template_body" name="template_body" rows={5} value={String(values.template_body ?? '')} aria-invalid={!!errors.template_body} oninput={(event) => { values.template_body = event.currentTarget.value; changed = true; }} />{#if errors.template_body}<Field.Error>{errors.template_body}</Field.Error>{/if}</Field.Field>
                                </Field.Group></Card.Content>
                            </Card.Root>
                        </div>
                    {:else if category === 'health_maintenance'}
                        <div class="grid gap-6 md:grid-cols-2">
                            <Card.Root>
                                <Card.Header><Card.Title>Maintenance status</Card.Title><Card.Description>Laravel maintenance mode is controlled with Artisan. Web controls are disabled.</Card.Description></Card.Header>
                                <Card.Content class="space-y-2 text-sm">
                                    <p><strong>Application:</strong> {health.application}</p>
                                    <p><strong>Database:</strong> {health.database}</p>
                                    <p><strong>Cache:</strong> {health.cache}</p>
                                    <p><strong>Queue:</strong> {health.queue}</p>
                                    <p><strong>Mode:</strong> {health.maintenance.active === null ? 'status unavailable' : health.maintenance.active ? 'maintenance' : 'operational'}</p>
                                    <p><strong>Driver / store:</strong> {health.maintenance.driver} / {health.maintenance.store}</p>
                                    <p><strong>Reason:</strong> {health.maintenance.reason ?? 'Not recorded'}</p>
                                    <p><strong>Last activation / actor:</strong> {health.maintenance.activated_at ?? 'Unknown'} / {health.maintenance.actor ?? 'Unknown'}</p>
                                    <p class="text-muted-foreground">Recover from the deployment container with <code>php artisan up</code>. Never rely on a super administrator session to bypass maintenance.</p>
                                </Card.Content>
                            </Card.Root>
                            <Card.Root>
                                <Card.Header><Card.Title>Public maintenance page</Card.Title><Card.Description>These values are embedded when you activate with <code>--render=errors::maintenance</code>.</Card.Description></Card.Header>
                                <Card.Content><Field.Group>
                                    <Field.Field data-invalid={!!errors.heading}><Field.Label for="heading">Heading</Field.Label><Input id="heading" name="heading" value={String(values.heading ?? '')} aria-invalid={!!errors.heading} oninput={(event) => { values.heading = event.currentTarget.value; changed = true; }} />{#if errors.heading}<Field.Error>{errors.heading}</Field.Error>{/if}</Field.Field>
                                    <Field.Field data-invalid={!!errors.description}><Field.Label for="description">Description</Field.Label><Textarea id="description" name="description" rows={4} value={String(values.description ?? '')} aria-invalid={!!errors.description} oninput={(event) => { values.description = event.currentTarget.value; changed = true; }} />{#if errors.description}<Field.Error>{errors.description}</Field.Error>{/if}</Field.Field>
                                    <Field.Field data-invalid={!!errors.support_contact}><Field.Label for="support_contact">Optional support contact</Field.Label><Input id="support_contact" name="support_contact" value={String(values.support_contact ?? '')} aria-invalid={!!errors.support_contact} oninput={(event) => { values.support_contact = event.currentTarget.value; changed = true; }} />{#if errors.support_contact}<Field.Error>{errors.support_contact}</Field.Error>{/if}</Field.Field>
                                    <Field.Field data-invalid={!!errors.scheduled_window}><Field.Label for="scheduled_window">Optional scheduled window</Field.Label><Input id="scheduled_window" name="scheduled_window" value={String(values.scheduled_window ?? '')} aria-invalid={!!errors.scheduled_window} oninput={(event) => { values.scheduled_window = event.currentTarget.value; changed = true; }} />{#if errors.scheduled_window}<Field.Error>{errors.scheduled_window}</Field.Error>{/if}</Field.Field>
                                    {@render securityNumber('retry_after', 'Retry interval (seconds)', 0, 86400, 'Use this value with Artisan --retry; zero omits Retry-After.')}
                                    {@render securityNumber('announcement_lead_hours', 'Announcement lead time (hours)', 1, 720, 'Show published notices before their scheduled start.')}
                                    <a class="text-sm underline" href="/admin/maintenance">Manage maintenance schedules and history</a>
                                    <p class="text-sm text-muted-foreground">Activate and recover through CLI commands documented for the deployment. Maintenance bypass grants access to the application only and does not grant admin authorization.</p>
                                </Field.Group></Card.Content>
                            </Card.Root>
                        </div>
                    {/if}
                    {#if changed}<p class="text-sm">Unsaved changes</p>{/if}
                    <Button type={sensitive ? 'button' : 'submit'} onclick={sensitive ? () => {
                        if (Number(settings.authentication.reauthentication_minutes) === 0 || Date.now() >= passwordConfirmedUntil) passwordDialogOpen = true;
                        else (document.getElementById('configuration-form') as HTMLFormElement)?.requestSubmit();
                    } : undefined} disabled={processing || !changed}><SaveIcon/> Save changes</Button>
                    {#if sensitive}
                        <Dialog bind:open={passwordDialogOpen}>
                          <DialogContent>
                            <div class="space-y-4">
                                <DialogTitle>Confirm change</DialogTitle>
                                <DialogDescription>Enter your current password to save these settings.</DialogDescription>
                                <Field.Field data-invalid={!!errors.current_password}>
                                    <Field.Label for="current_password">Current password</Field.Label>
                                    <PasswordInput id="current_password" name="current_password" form="configuration-form" autocomplete="current-password" required aria-invalid={!!errors.current_password} />
                                    {#if errors.current_password}<Field.Error>{errors.current_password}</Field.Error>{/if}
                                </Field.Field>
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
        {#if category === 'notifications'}
            <Card.Root>
                <Card.Header><Card.Title>Test email delivery</Card.Title><Card.Description>Save notification settings first, then send a test email through the deployment mail transport.</Card.Description></Card.Header>
                <Card.Content>
                    <Form action="/admin/configuration/test-notification" method="post" novalidate>
                        {#snippet children({ errors, processing })}
                            <Field.Field data-invalid={!!errors.email}>
                                <Field.Label for="test_email">Recipient email</Field.Label>
                                <Input id="test_email" name="email" type="email" required bind:value={testEmail} aria-invalid={!!errors.email} />
                                {#if errors.email}<Field.Error>{errors.email}</Field.Error>{/if}
                            </Field.Field>
                            <Button type="submit" disabled={processing || !testEmail}>{processing ? 'Sending…' : 'Send test email'}</Button>
                        {/snippet}
                    </Form>
                </Card.Content>
            </Card.Root>
        {/if}
        {#if category === 'authentication'}
            <Dialog open={emergencyAction !== null} onOpenChange={(open) => { if (!open) emergencyAction = null; }}>
                <DialogContent>
                    <DialogTitle>{emergencyAction === 'logout' ? 'Log out all other accounts?' : emergencyAction === 'lockdown' ? 'Log out all account and engage lockdown mode?' : 'End authentication lockdown?'}</DialogTitle>
                    <DialogDescription>{emergencyAction === 'lockdown' ? 'All non-super-administrator sessions will end. Give a reason that will appear on the login page, then confirm with your password.' : 'Enter your password to confirm this emergency action.'}</DialogDescription>
                    <Form action="/admin/configuration/emergency" method="post" novalidate onSuccess={() => (emergencyAction = null)}>
                        {#snippet children({ errors, processing })}
                            <input type="hidden" name="action" value={emergencyAction ?? ''} />
                            <div class="space-y-4">
                                {#if emergencyAction === 'lockdown'}
                                    <Field.Field data-invalid={!!errors.reason}>
                                        <Field.Label for="lockdown_reason">Lockdown reason</Field.Label>
                                        <Textarea id="lockdown_reason" name="reason" maxlength={500} required aria-invalid={!!errors.reason} />
                                        {#if errors.reason}<Field.Error>{errors.reason}</Field.Error>{/if}
                                    </Field.Field>
                                {/if}
                                <Field.Field data-invalid={!!errors.current_password}>
                                    <Field.Label for="emergency_password">Current password</Field.Label>
                                    <PasswordInput id="emergency_password" name="current_password" autocomplete="current-password" required aria-invalid={!!errors.current_password} />
                                    {#if errors.current_password}<Field.Error>{errors.current_password}</Field.Error>{/if}
                                    {#if errors.action}<Field.Error>{errors.action}</Field.Error>{/if}
                                </Field.Field>
                                <div class="flex justify-end gap-2">
                                    <Button type="button" variant="outline" onclick={() => (emergencyAction = null)}>Cancel</Button>
                                    <Button type="submit" variant="destructive" disabled={processing}>{processing ? 'Working…' : 'Confirm action'}</Button>
                                </div>
                            </div>
                        {/snippet}
                    </Form>
                </DialogContent>
            </Dialog>
        {/if}
    </div>
