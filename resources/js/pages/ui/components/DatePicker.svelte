<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Date Picker", href: "/admin/ui/date-picker" }] };
</script>

<script lang="ts">
    import {
        DateFormatter,
        getLocalTimeZone,
        type DateValue,
    } from '@internationalized/date';
    import { Button } from '@/components/ui/button';
    import { Calendar } from '@/components/ui/calendar';
    import * as Popover from '@/components/ui/popover';
    let value = $state<DateValue>();
    const formatter = new DateFormatter('en-US', { dateStyle: 'long' });

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import {
        DateFormatter,
        getLocalTimeZone,
        type DateValue,
    } from '@internationalized/date';
    import { Button } from '@/components/ui/button';
    import { Calendar } from '@/components/ui/calendar';
    import * as Popover from '@/components/ui/popover';
    let value = $state<DateValue>();
    const formatter = new DateFormatter('en-US', { dateStyle: 'long' });
<\x2fscript>

<div class="flex flex-col gap-4">
    <Popover.Root>
        <Popover.Trigger>
            {#snippet child({ props })}<Button
                    {...props}
                    variant="outline"
                    aria-label="Choose a date"
                >
                    {value
                        ? formatter.format(value.toDate(getLocalTimeZone()))
                        : 'Choose a date'}
                </Button>{/snippet}
        </Popover.Trigger><Popover.Content class="w-auto p-0">
            <Calendar
                type="single"
                bind:value
                initialFocus
                captionLayout="dropdown"
            />
        </Popover.Content>
    </Popover.Root>
    <p role="status">Selected date: {value?.toString() || 'None'}</p>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Open the calendar with Enter, navigate dates with arrow keys, and close with Escape."
>
    <div class="flex flex-col gap-4">
        <Popover.Root>
            <Popover.Trigger>
                {#snippet child({ props })}<Button
                        {...props}
                        variant="outline"
                        aria-label="Choose a date"
                    >
                        {value
                            ? formatter.format(value.toDate(getLocalTimeZone()))
                            : 'Choose a date'}
                    </Button>{/snippet}
            </Popover.Trigger><Popover.Content class="w-auto p-0">
                <Calendar
                    type="single"
                    bind:value
                    initialFocus
                    captionLayout="dropdown"
                />
            </Popover.Content>
        </Popover.Root>
        <p role="status">Selected date: {value?.toString() || 'None'}</p>
    </div>
</Showcase>
