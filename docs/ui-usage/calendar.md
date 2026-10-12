# Calendar

Select a date in an inline calendar. Import from `@/components/ui/calendar`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/calendar';
    import type { DateValue } from '@internationalized/date';
    let date = $state<DateValue>();
</script>

<UI.Calendar type="single" bind:value={date} aria-label="Select a date" />
```

The value is a `DateValue`, not a JavaScript `Date`. Use `captionLayout="dropdown"` for month/year selectors. See Date Picker for a popover composition.

Named exports: `Calendar`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/calendar/index.ts).

[Official Calendar guide](https://www.shadcn-svelte.com/docs/components/calendar).
