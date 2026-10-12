# Field

Compose labels, help text, and validation around a control. Import from `@/components/ui/field`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/field';
    import { Input } from '@/components/ui/input';
</script>

<UI.Field>
    <UI.Label for="project-name">Project name</UI.Label>
    <Input id="project-name" name="name" required />
    <UI.Description>Visible to your team.</UI.Description>
</UI.Field>
```

`FieldError` renders validation feedback. `FieldSet` and `FieldLegend` group related controls; `FieldGroup`, `FieldContent`, `FieldTitle`, and `FieldSeparator` arrange larger forms.

Named exports: `FieldSet`, `FieldLegend`, `FieldGroup`, `FieldContent`, `FieldLabel`, `FieldTitle`, `FieldDescription`, `FieldSeparator`, `FieldError`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/field/index.ts).

[Official Field guide](https://www.shadcn-svelte.com/docs/components/field).
