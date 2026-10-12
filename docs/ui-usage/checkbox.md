# Checkbox

Use `Checkbox` for a boolean choice. Import from `@/components/ui/checkbox`.

```svelte
<script lang="ts">
    import { Checkbox } from '@/components/ui/checkbox';
    import { Label } from '@/components/ui/label';
    let updates = $state(false);
</script>

<div class="flex items-center gap-2">
    <Checkbox id="updates" name="updates" bind:checked={updates} />
    <Label for="updates">Email me updates</Label>
</div>
```

- `checked` and `indeterminate` are bindable. Use `indeterminate` for a partially selected group.
- Keep `Label for` and `Checkbox id` matched. Native form props such as `name`, `value`, and `disabled` pass through to the Bits UI root.
- Exports: `Checkbox` and `Root`.
