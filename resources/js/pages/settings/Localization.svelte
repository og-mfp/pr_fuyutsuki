<script module lang="ts">
    import { edit } from '@/routes/localization';

    export const layout = {
        breadcrumbs: [{ title: 'Localization settings', href: edit() }],
    };
</script>

<script lang="ts">
    import { Form } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import Heading from '@/components/Heading.svelte';
    import InputError from '@/components/InputError.svelte';
    import { Button } from '@/components/ui/button';
    import { Label } from '@/components/ui/label';
    import * as Select from '@/components/ui/select';
    import { update } from '@/routes/localization';
    import { Spinner } from '@/components/ui/spinner';

    let { localization, timezones }: { localization?: { language: string; timezone: string; date_format: string; time_format: string }; timezones: string[] } = $props();

    const languageOptions = [{ value: 'en', label: 'English' }, { value: 'id', label: 'Bahasa Indonesia' }];
    const dateFormatOptions = [{ value: 'Y-m-d', label: 'YYYY-MM-DD' }, { value: 'd/m/Y', label: 'DD/MM/YYYY' }, { value: 'm/d/Y', label: 'MM/DD/YYYY' }];
    const timeFormatOptions = [{ value: 'H:i', label: '24-hour' }, { value: 'h:i A', label: '12-hour (AM & PM)' }];
    const timezoneOptions = $derived(timezones.map((timezone) => ({ value: timezone, label: timezone })));

</script>

<AppHead title="Localization settings" />
<h1 class="sr-only">Localization settings</h1>

{#if localization}
<div class="space-y-6">
    <Heading variant="small" title="Localization" description="Choose how dates and times appear for your account. Stored timestamps use UTC." />
    <Form action={update.url()} method="patch" class="space-y-6" options={{ preserveScroll: true }}>
        {#snippet children({ errors, processing, wasSuccessful })}
            <div class="grid gap-4 sm:grid-cols-2">
                <div class="grid gap-2"><Label for="language">Language</Label><Select.Root type="single" name="language" items={languageOptions} value={localization.language}><Select.Trigger id="language" class="w-full"><Select.Value placeholder="Choose language" /></Select.Trigger><Select.Content><Select.Group>{#each languageOptions as option (option.value)}<Select.Item value={option.value}>{option.label}</Select.Item>{/each}</Select.Group></Select.Content></Select.Root><InputError message={errors.language} /></div>
                <div class="grid gap-2"><Label for="timezone">Timezone</Label><Select.Searchable id="timezone" name="timezone" options={timezoneOptions} value={localization.timezone} placeholder="Choose timezone" searchPlaceholder="Search timezones" /><InputError message={errors.timezone} /></div>
                <div class="grid gap-2"><Label for="date_format">Date format</Label><Select.Root type="single" name="date_format" items={dateFormatOptions} value={localization.date_format}><Select.Trigger id="date_format" class="w-full"><Select.Value placeholder="Choose date format" /></Select.Trigger><Select.Content><Select.Group>{#each dateFormatOptions as option (option.value)}<Select.Item value={option.value}>{option.label}</Select.Item>{/each}</Select.Group></Select.Content></Select.Root><InputError message={errors.date_format} /></div>
                <div class="grid gap-2"><Label for="time_format">Time format</Label><Select.Root type="single" name="time_format" items={timeFormatOptions} value={localization.time_format}><Select.Trigger id="time_format" class="w-full"><Select.Value placeholder="Choose time format" /></Select.Trigger><Select.Content><Select.Group>{#each timeFormatOptions as option (option.value)}<Select.Item value={option.value}>{option.label}</Select.Item>{/each}</Select.Group></Select.Content></Select.Root><InputError message={errors.time_format} /></div>
            </div>
            <div class="flex items-center gap-4"><Button type="submit" disabled={processing}>{processing ? 'Saving…' : 'Save localization'}</Button>{#if wasSuccessful}<p role="status" class="text-sm text-green-600 dark:text-green-500">Localization saved.</p>{/if}</div>
        {/snippet}
    </Form>
</div>
{:else}
<div class="flex min-h-48 items-center justify-center">
    <Spinner aria-label="Loading localization settings" class="size-7" />
</div>
{/if}
