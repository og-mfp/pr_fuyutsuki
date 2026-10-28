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
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import { update } from '@/routes/localization';

    let { localization, timezones }: { localization: { language: string; timezone: string; date_format: string; time_format: string; number_format: string; currency: string; currency_display: string }; timezones: string[] } = $props();
</script>

<AppHead title="Localization settings" />
<h1 class="sr-only">Localization settings</h1>

<div class="space-y-6">
    <Heading variant="small" title="Localization" description="Choose how dates, times, and numbers appear for your account. Stored timestamps use UTC." />
    <Form action={update.url()} method="patch" class="space-y-6" options={{ preserveScroll: true }}>
        {#snippet children({ errors, processing, wasSuccessful })}
            <div class="grid gap-4 sm:grid-cols-2">
                <div class="grid gap-2"><Label for="language">Language</Label><select id="language" name="language" class="h-9 rounded-md border bg-background px-3" value={localization.language}><option value="en">English</option><option value="id">Bahasa Indonesia</option></select><InputError message={errors.language} /></div>
                <div class="grid gap-2"><Label for="timezone">Timezone</Label><Input id="timezone" name="timezone" list="profile-timezones" value={localization.timezone} required /><datalist id="profile-timezones">{#each timezones as timezone}<option value={timezone}></option>{/each}</datalist><InputError message={errors.timezone} /></div>
                <div class="grid gap-2"><Label for="date_format">Date format</Label><select id="date_format" name="date_format" class="h-9 rounded-md border bg-background px-3" value={localization.date_format}><option>Y-m-d</option><option>d/m/Y</option><option>m/d/Y</option></select><InputError message={errors.date_format} /></div>
                <div class="grid gap-2"><Label for="time_format">Time format</Label><select id="time_format" name="time_format" class="h-9 rounded-md border bg-background px-3" value={localization.time_format}><option>H:i</option><option>h:i A</option></select><InputError message={errors.time_format} /></div>
                <div class="grid gap-2"><Label for="number_format">Number format</Label><select id="number_format" name="number_format" class="h-9 rounded-md border bg-background px-3" value={localization.number_format}><option>1,234.56</option><option>1.234,56</option><option>1 234,56</option></select><InputError message={errors.number_format} /></div>
                <div class="grid gap-2"><Label for="currency">Currency code</Label><Input id="currency" name="currency" value={localization.currency} maxlength={3} required /><InputError message={errors.currency} /></div>
                <div class="grid gap-2"><Label for="currency_display">Currency display</Label><select id="currency_display" name="currency_display" class="h-9 rounded-md border bg-background px-3" value={localization.currency_display}><option value="symbol">Symbol</option><option value="code">Code</option></select><InputError message={errors.currency_display} /></div>
            </div>
            <div class="flex items-center gap-4"><Button type="submit" disabled={processing}>{processing ? 'Saving…' : 'Save localization'}</Button>{#if wasSuccessful}<p role="status" class="text-sm text-green-600 dark:text-green-500">Localization saved.</p>{/if}</div>
        {/snippet}
    </Form>
</div>
