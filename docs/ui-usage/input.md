# Input

Use `Input` for a styled native input. Import from `@/components/ui/input`.

```svelte
<script lang="ts">
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    let name = $state('');
</script>

<Label for="name">Name</Label>
<Input id="name" name="name" bind:value={name} required />
```

- Native input props pass through: `type`, `placeholder`, `required`, `disabled`, `autocomplete`, and so on. `value` is bindable.
- `type="file"` supports `bind:files`; its type is checked separately from text inputs.
- Pair with `Label` and use `aria-invalid` plus `@/components/InputError.svelte` for validation errors. The project also has `@/components/PasswordInput.svelte` for password visibility.
- Exports: `Input` and `Root`.
