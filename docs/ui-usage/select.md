# Select

Use `Select` for a choice from a list. Import from `@/components/ui/select`.

```svelte
<script lang="ts">
    import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
    let status = $state('draft');
</script>

<Select type="single" bind:value={status} name="status">
    <SelectTrigger aria-label="Status"><SelectValue /></SelectTrigger>
    <SelectContent>
        <SelectItem value="draft">Draft</SelectItem>
        <SelectItem value="published">Published</SelectItem>
    </SelectContent>
</Select>
```

- `value` and `open` are bindable. `name` makes the selected value part of a form. `SelectTrigger` has `size="default"` or `size="sm"`.
- For sections use `SelectGroup`, `SelectGroupHeading`, `SelectLabel`, and `SelectSeparator`. `SelectContent` already supplies its portal and scroll controls; `SelectPortal`, `SelectScrollUpButton`, and `SelectScrollDownButton` are exported for custom compositions.
- Exports: `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`, `SelectGroup`, `SelectGroupHeading`, `SelectLabel`, `SelectSeparator`, `SelectPortal`, `SelectScrollUpButton`, `SelectScrollDownButton`, plus short part aliases.
