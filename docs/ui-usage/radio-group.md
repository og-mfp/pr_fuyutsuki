# Radio Group

Pick exactly one option. Import from `@/components/ui/radio-group`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/radio-group';
    let plan = $state('starter');
</script>

<UI.Root bind:value={plan} aria-label="Plan">
    <div class="flex items-center gap-2"><UI.Item id="starter" value="starter" /><label for="starter">Starter</label></div>
    <div class="flex items-center gap-2"><UI.Item id="team" value="team" /><label for="team">Team</label></div>
</UI.Root>
```

Use a `name` on the root when the selection is part of a native form.

Named exports: `RadioGroup`, `RadioGroupItem`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/radio-group/index.ts).

[Official Radio Group guide](https://www.shadcn-svelte.com/docs/components/radio-group).
