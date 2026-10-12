# Date Picker

The official Date Picker category combines the installed [Popover](popover.md) with [Calendar](calendar.md) or [Range Calendar](range-calendar.md). There is no separate `date-picker` import.

```svelte
<script lang="ts">
    import { DateFormatter, getLocalTimeZone, type DateValue } from '@internationalized/date';
    import { Button } from '@/components/ui/button';
    import { Calendar } from '@/components/ui/calendar';
    import * as Popover from '@/components/ui/popover';

    const formatter = new DateFormatter('en-US', { dateStyle: 'medium' });
    let date = $state<DateValue>();
</script>

<Popover.Root>
    <Popover.Trigger>
        {#snippet child({ props })}
            <Button {...props} variant="outline">
                {date ? formatter.format(date.toDate(getLocalTimeZone())) : 'Choose a date'}
            </Button>
        {/snippet}
    </Popover.Trigger>
    <Popover.Content class="w-auto p-0">
        <Calendar type="single" bind:value={date} />
    </Popover.Content>
</Popover.Root>
```

Use `RangeCalendar` for start/end dates. When submitting to Laravel, convert the selected `DateValue` to the date string expected by that endpoint. [Official Date Picker guide](https://www.shadcn-svelte.com/docs/components/date-picker).
