# Input Group

Place text or controls beside an input. Import from `@/components/ui/input-group`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/input-group';
</script>

<UI.Root>
    <UI.Addon>https://</UI.Addon>
    <UI.Input aria-label="Website domain" name="domain" placeholder="example.com" />
</UI.Root>
```

`InputGroupAddon` supports inline and block alignment. `InputGroupButton`, `InputGroupText`, and `InputGroupTextarea` cover other attachments.

Named exports: `InputGroup`, `InputGroupAddon`, `InputGroupButton`, `InputGroupInput`, `InputGroupText`, `InputGroupTextarea`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/input-group/index.ts).

[Official Input Group guide](https://www.shadcn-svelte.com/docs/components/input-group).
