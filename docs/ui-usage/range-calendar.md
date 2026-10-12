# Range Calendar

Select a start and end date inline. Import from `@/components/ui/range-calendar`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/range-calendar';
    import type { DateRange } from 'bits-ui';
    let range = $state<DateRange>();
</script>

<UI.RangeCalendar bind:value={range} aria-label="Trip dates" />
```

The value is a date range from Bits UI. `captionLayout="dropdown"` enables month and year selectors.

Named exports: `RangeCalendar`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/range-calendar/index.ts).

[Official Range Calendar guide](https://www.shadcn-svelte.com/docs/components/range-calendar).
