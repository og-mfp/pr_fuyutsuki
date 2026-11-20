<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Range Calendar", href: "/admin/ui/range-calendar" }] };
</script>

<script lang="ts">
    import CalendarIcon from '@lucide/svelte/icons/calendar';
    import {
        CalendarDate,
        DateFormatter,
        getLocalTimeZone,
        today,
    } from '@internationalized/date';
    import type { DateRange } from 'bits-ui';
    import { Button } from '@/components/ui/button';
    import * as Field from '@/components/ui/field';
    import * as Popover from '@/components/ui/popover';
    import { RangeCalendar } from '@/components/ui/range-calendar';

    const formatter = new DateFormatter('en-US', { dateStyle: 'medium' });
    const year = today(getLocalTimeZone()).year;
    let value = $state<DateRange | undefined>({
        start: new CalendarDate(year, 1, 20),
        end: new CalendarDate(year, 2, 9),
    });

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import CalendarIcon from '@lucide/svelte/icons/calendar';
    import {
        CalendarDate,
        DateFormatter,
        getLocalTimeZone,
        today,
    } from '@internationalized/date';
    import type { DateRange } from 'bits-ui';
    import { Button } from '@/components/ui/button';
    import * as Field from '@/components/ui/field';
    import * as Popover from '@/components/ui/popover';
    import { RangeCalendar } from '@/components/ui/range-calendar';

    const formatter = new DateFormatter('en-US', { dateStyle: 'medium' });
    const year = today(getLocalTimeZone()).year;
    let value = $state<DateRange | undefined>({
        start: new CalendarDate(year, 1, 20),
        end: new CalendarDate(year, 2, 9),
    });
<\x2fscript>

<Field.Field class="w-full max-w-sm">
    <Field.Label for="date-picker-range">Date range</Field.Label>
    <Popover.Root>
        <Popover.Trigger id="date-picker-range">
            {#snippet child({ props })}
                <Button
                    {...props}
                    variant="outline"
                    class="w-full justify-start px-2.5 font-normal"
                >
                    <CalendarIcon data-icon="inline-start" />
                    {#if value?.start}
                        {#if value.end}
                            {formatter.format(
                                value.start.toDate(getLocalTimeZone()),
                            )} – {formatter.format(
                                value.end.toDate(getLocalTimeZone()),
                            )}
                        {:else}
                            {formatter.format(
                                value.start.toDate(getLocalTimeZone()),
                            )}
                        {/if}
                    {:else}
                        Pick a date range
                    {/if}
                </Button>
            {/snippet}
        </Popover.Trigger>
        <Popover.Content class="w-auto p-0" align="start">
            <RangeCalendar
                bind:value
                numberOfMonths={1}
                aria-label="Select a date range"
            />
        </Popover.Content>
    </Popover.Root>
</Field.Field>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Select a start and end date with keyboard or pointer. The trigger reports the selected range."
>
    <Field.Field class="w-full max-w-sm">
        <Field.Label for="date-picker-range">Date range</Field.Label>
        <Popover.Root>
            <Popover.Trigger id="date-picker-range">
                {#snippet child({ props })}
                    <Button
                        {...props}
                        variant="outline"
                        class="w-full justify-start px-2.5 font-normal"
                    >
                        <CalendarIcon data-icon="inline-start" />
                        {#if value?.start}
                            {#if value.end}
                                {formatter.format(
                                    value.start.toDate(getLocalTimeZone()),
                                )} – {formatter.format(
                                    value.end.toDate(getLocalTimeZone()),
                                )}
                            {:else}
                                {formatter.format(
                                    value.start.toDate(getLocalTimeZone()),
                                )}
                            {/if}
                        {:else}
                            Pick a date range
                        {/if}
                    </Button>
                {/snippet}
            </Popover.Trigger>
            <Popover.Content class="w-auto p-0" align="start">
                <RangeCalendar
                    bind:value
                    numberOfMonths={1}
                    aria-label="Select a date range"
                />
            </Popover.Content>
        </Popover.Root>
    </Field.Field>
</Showcase>
