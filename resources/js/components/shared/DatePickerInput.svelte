<script lang="ts">
    import { page } from '@inertiajs/svelte';
    import { parseDate, type DateValue } from '@internationalized/date';
    import CalendarDaysIcon from '@lucide/svelte/icons/calendar-days';
    import { IsMobile } from '@/hooks/is-mobile.svelte';
    import { formatDate } from '@/lib/date-format';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { Calendar } from '@/components/ui/calendar';
    import * as Popover from '@/components/ui/popover';
    import type { HTMLInputAttributes } from 'svelte/elements';

    type Props = Omit<HTMLInputAttributes, 'type' | 'value' | 'files'> & {
        id: string;
        name: string;
        type: 'date' | 'datetime-local';
        value?: string;
        label: string;
    };

    let { id, name, type, value = $bindable(''), label, required, disabled, ...props }: Props = $props();
    const isMobile = new IsMobile();
    const localization = $derived(page.props.auth.user.localization as { language: string; date_format: string; time_format: string });
    const locale = $derived(localization.language === 'id' ? 'id-ID' : 'en-US');
    let open = $state(false);
    let selectedDate = $state<DateValue | undefined>();
    let displayDate = $state('');
    let displayTime = $state('');
    let dateInput = $state<HTMLInputElement | null>(null);
    let timeInput = $state<HTMLInputElement | null>(null);

    $effect(() => {
        const date = value.slice(0, 10);
        try {
            selectedDate = date ? parseDate(date) : undefined;
        } catch {
            selectedDate = undefined;
        }
        const nextDisplayDate = date ? formatDate(date, localization.date_format) : '';
        const nextDisplayTime = value.slice(11, 16) ? formatTime(value.slice(11, 16), localization.time_format) : '';
        displayDate = nextDisplayDate;
        displayTime = nextDisplayTime;
        const parsedTime = parseDisplayTime(nextDisplayTime);
        timeInput?.setCustomValidity(type === 'datetime-local' && nextDisplayTime && parsedTime !== value.slice(11, 16) ? 'Enter a valid time in the displayed format.' : '');
    });

    function parseDisplayDate(display: string) {
        const order = localization.date_format.split(/[-/]/);
        const separator = localization.date_format.includes('/') ? '/' : '-';
        const parts = display.split(separator);
        if (parts.length !== 3 || parts.some((part, index) => order[index] === 'Y' ? !/^\d{4}$/.test(part) : !/^\d{1,2}$/.test(part))) return '';
        const values = Object.fromEntries(order.map((part, index) => [part, parts[index]]));
        const iso = `${values.Y?.padStart(4, '0')}-${values.m?.padStart(2, '0')}-${values.d?.padStart(2, '0')}`;
        try {
            parseDate(iso);
            return iso;
        } catch {
            return '';
        }
    }

    function formatTime(time: string, format: string) {
        const [hour, minute] = time.split(':').map(Number);
        if (format === 'h:i A') return `${String(hour % 12 || 12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
        return time;
    }

    function parseDisplayTime(display: string) {
        if (localization.time_format === 'h:i A') {
            const match = /^(0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM)$/i.exec(display.trim());
            if (!match) return '';
            const hour = (Number(match[1]) % 12) + (match[3].toUpperCase() === 'PM' ? 12 : 0);
            return `${String(hour).padStart(2, '0')}:${match[2]}`;
        }
        return /^([01]\d|2[0-3]):([0-5]\d)$/.test(display) ? display : '';
    }

    function chooseDate(date: DateValue | undefined) {
        if (!date) return;
        const selected = date.toString();
        value = type === 'datetime-local' ? `${selected}T${parseDisplayTime(displayTime) || value.slice(11, 16)}` : selected;
        dateInput?.setCustomValidity('');
        selectedDate = date;
        open = false;
    }
</script>

{#if isMobile.current}
    <Input {id} {name} {type} bind:value {required} {disabled} {...props} />
{:else}
    <div class="flex gap-2">
        <input type="hidden" {name} value={value} {disabled} />
        <Input
            bind:ref={dateInput}
            {id}
            type="text"
            bind:value={displayDate}
            {required}
            {disabled}
            placeholder={localization.date_format.replace('Y', 'YYYY').replace('m', 'MM').replace('d', 'DD')}
            aria-label={label}
            oninput={(event) => {
                displayDate = event.currentTarget.value;
                const parsed = parseDisplayDate(displayDate);
                dateInput?.setCustomValidity(displayDate && !parsed ? 'Enter a valid date in the displayed format.' : '');
                if (parsed) value = type === 'datetime-local' ? `${parsed}T${parseDisplayTime(displayTime) || value.slice(11, 16)}` : parsed;
                else if (!displayDate) value = '';
            }}
            {...props}
        />
        {#if type === 'datetime-local'}
            <Input
                bind:ref={timeInput}
                type="text"
                inputmode="text"
                aria-label={`${label} time`}
                bind:value={displayTime}
                placeholder={localization.time_format === 'h:i A' ? 'hh:mm AM' : 'HH:mm'}
                required={required}
                {disabled}
                oninput={(event) => {
                    displayTime = event.currentTarget.value;
                    const parsed = parseDisplayTime(displayTime);
                    timeInput?.setCustomValidity(displayTime && !parsed ? 'Enter a valid time in the displayed format.' : '');
                    if (parsed && parseDisplayDate(displayDate) === value.slice(0, 10)) value = `${value.slice(0, 10)}T${parsed}`;
                    else if (!displayTime) {
                        if (!displayDate || parseDisplayDate(displayDate)) {
                            value = '';
                            displayDate = '';
                        }
                    }
                }}
                class="w-32"
            />
        {/if}
        <Popover.Root bind:open>
            <Popover.Trigger>
                {#snippet child({ props: triggerProps })}
                        <Button {...triggerProps} type="button" variant="outline" aria-label={`Open date picker for ${label}`} {disabled}>
                        <CalendarDaysIcon />
                    </Button>
                {/snippet}
            </Popover.Trigger>
            <Popover.Content class="w-auto p-0" align="end">
                <Calendar type="single" locale={locale} value={selectedDate} onValueChange={chooseDate} initialFocus captionLayout="dropdown" />
            </Popover.Content>
        </Popover.Root>
    </div>
{/if}
