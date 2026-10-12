# Label

Use `Label` for a form control's visible name. Import from `@/components/ui/label`.

```svelte
<script lang="ts">
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
</script>

<Label for="email">Email address</Label>
<Input id="email" name="email" type="email" autocomplete="email" />
```

- `for` must match the control's `id` so clicking the label focuses the field. This also works with `Checkbox`.
- The component wraps the Bits UI label and accepts its props and `class`.
- Exports: `Label` and `Root`.
