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
    import * as Select from '@/components/ui/select';
    import { update } from '@/routes/localization';
    import { Spinner } from '@/components/ui/spinner';

    let { localization, timezones }: { localization?: { language: string; timezone: string; date_format: string; time_format: string; number_format: string; currency: string; currency_display: string }; timezones: string[] } = $props();

    const numberFormats = {
        '1,234.56': { thousands: ',', decimal: '.' },
        '1.234,56': { thousands: '.', decimal: ',' },
        '1 234,56': { thousands: ' ', decimal: ',' },
    } as const;
    function getNumberFormat(format: string) {
        return numberFormats[format as keyof typeof numberFormats] ?? numberFormats['1,234.56'];
    }
    let thousandsSymbol = $state(',');
    let decimalSymbol = $state('.');
    $effect(() => {
        if (!localization) return;
        const format = getNumberFormat(localization.number_format);
        thousandsSymbol = format.thousands;
        decimalSymbol = format.decimal;
    });
    const numberFormat = $derived(thousandsSymbol === ',' && decimalSymbol === '.' ? '1,234.56' : thousandsSymbol === '.' && decimalSymbol === ',' ? '1.234,56' : '1 234,56');
    const languageOptions = [{ value: 'en', label: 'English' }, { value: 'id', label: 'Bahasa Indonesia' }];
    const dateFormatOptions = [{ value: 'Y-m-d', label: 'YYYY-MM-DD' }, { value: 'd/m/Y', label: 'DD/MM/YYYY' }, { value: 'm/d/Y', label: 'MM/DD/YYYY' }];
    const timeFormatOptions = [{ value: 'H:i', label: '24-hour' }, { value: 'h:i A', label: '12-hour (AM & PM)' }];
    const thousandsOptions = [{ value: ',', label: 'Comma (,)' }, { value: '.', label: 'Period (.)' }, { value: ' ', label: 'Space' }];
    const decimalOptions = $derived(thousandsSymbol === ',' ? [{ value: '.', label: 'Period (.)' }] : [{ value: ',', label: 'Comma (,)' }]);
    const currencyDisplayOptions = [{ value: 'symbol', label: 'Symbol' }, { value: 'code', label: 'Code' }];
    const timezoneOptions = $derived(timezones.map((timezone) => ({ value: timezone, label: timezone })));

    function setThousandsSymbol(value: string) {
        if (value !== ',' && value !== '.' && value !== ' ') return;
        thousandsSymbol = value;
        decimalSymbol = value === ',' ? '.' : ',';
    }
</script>

<AppHead title="Localization settings" />
<h1 class="sr-only">Localization settings</h1>

{#if localization}
<div class="space-y-6">
    <Heading variant="small" title="Localization" description="Choose how dates, times, and numbers appear for your account. Stored timestamps use UTC." />
    <Form action={update.url()} method="patch" class="space-y-6" options={{ preserveScroll: true }}>
        {#snippet children({ errors, processing, wasSuccessful })}
            <div class="grid gap-4 sm:grid-cols-2">
                <div class="grid gap-2"><Label for="language">Language</Label><Select.Root type="single" name="language" items={languageOptions} value={localization.language}><Select.Trigger id="language" class="w-full"><Select.Value placeholder="Choose language" /></Select.Trigger><Select.Content><Select.Group>{#each languageOptions as option (option.value)}<Select.Item value={option.value}>{option.label}</Select.Item>{/each}</Select.Group></Select.Content></Select.Root><InputError message={errors.language} /></div>
                <div class="grid gap-2"><Label for="timezone">Timezone</Label><Select.Searchable id="timezone" name="timezone" options={timezoneOptions} value={localization.timezone} placeholder="Choose timezone" searchPlaceholder="Search timezones" /><InputError message={errors.timezone} /></div>
                <div class="grid gap-2"><Label for="date_format">Date format</Label><Select.Root type="single" name="date_format" items={dateFormatOptions} value={localization.date_format}><Select.Trigger id="date_format" class="w-full"><Select.Value placeholder="Choose date format" /></Select.Trigger><Select.Content><Select.Group>{#each dateFormatOptions as option (option.value)}<Select.Item value={option.value}>{option.label}</Select.Item>{/each}</Select.Group></Select.Content></Select.Root><InputError message={errors.date_format} /></div>
                <div class="grid gap-2"><Label for="time_format">Time format</Label><Select.Root type="single" name="time_format" items={timeFormatOptions} value={localization.time_format}><Select.Trigger id="time_format" class="w-full"><Select.Value placeholder="Choose time format" /></Select.Trigger><Select.Content><Select.Group>{#each timeFormatOptions as option (option.value)}<Select.Item value={option.value}>{option.label}</Select.Item>{/each}</Select.Group></Select.Content></Select.Root><InputError message={errors.time_format} /></div>
                <div class="grid gap-2"><Label for="thousands_symbol">Thousands symbol</Label><Select.Root type="single" items={thousandsOptions} value={thousandsSymbol} onValueChange={setThousandsSymbol}><Select.Trigger id="thousands_symbol" class="w-full"><Select.Value placeholder="Choose thousands symbol" /></Select.Trigger><Select.Content><Select.Group>{#each thousandsOptions as option (option.value)}<Select.Item value={option.value}>{option.label}</Select.Item>{/each}</Select.Group></Select.Content></Select.Root><InputError message={errors.number_format} /></div>
                <div class="grid gap-2"><Label for="decimal_symbol">Decimal symbol</Label><Select.Root type="single" items={decimalOptions} bind:value={decimalSymbol}><Select.Trigger id="decimal_symbol" class="w-full"><Select.Value placeholder="Choose decimal symbol" /></Select.Trigger><Select.Content><Select.Group>{#each decimalOptions as option (option.value)}<Select.Item value={option.value}>{option.label}</Select.Item>{/each}</Select.Group></Select.Content></Select.Root><input type="hidden" name="number_format" value={numberFormat} /></div>
                <div class="grid gap-2"><Label for="currency">Currency code</Label><input type="hidden" name="currency" value={localization.currency} /><Input id="currency" value={localization.currency} maxlength={3} disabled /><InputError message={errors.currency} /></div>
                <div class="grid gap-2"><Label for="currency_display">Currency display</Label><Select.Root type="single" items={currencyDisplayOptions} value={localization.currency_display} disabled><Select.Trigger id="currency_display" class="w-full"><Select.Value placeholder="Choose display" /></Select.Trigger><Select.Content><Select.Group>{#each currencyDisplayOptions as option (option.value)}<Select.Item value={option.value}>{option.label}</Select.Item>{/each}</Select.Group></Select.Content></Select.Root><input type="hidden" name="currency_display" value={localization.currency_display} /><InputError message={errors.currency_display} /></div>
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
