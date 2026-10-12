# Textarea

Accept multi-line text. Import from `@/components/ui/textarea`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/textarea';
    let notes = $state('');
</script>

<label for="notes">Notes</label>
<UI.Textarea id="notes" name="notes" bind:value={notes} rows={4} />
```

Native textarea attributes pass through. Use `aria-invalid` and the project validation components when showing errors.

Named exports: `Textarea`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/textarea/index.ts).

[Official Textarea guide](https://www.shadcn-svelte.com/docs/components/textarea).
