# Button Group

Place related buttons together. Import from `@/components/ui/button-group`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/button-group';
    import { Button } from '@/components/ui/button';
</script>

<UI.Root aria-label="Text alignment">
    <Button variant="outline">Left</Button>
    <Button variant="outline">Center</Button>
</UI.Root>
```

`orientation="vertical"` stacks controls. `ButtonGroupText` and `ButtonGroupSeparator` are available for mixed controls.

Named exports: `ButtonGroup`, `ButtonGroupText`, `ButtonGroupSeparator`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/button-group/index.ts).

[Official Button Group guide](https://www.shadcn-svelte.com/docs/components/button-group).
