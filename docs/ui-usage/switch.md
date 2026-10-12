# Switch

Toggle a setting immediately. Import from `@/components/ui/switch`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/switch';
    let enabled = $state(false);
</script>

<div class="flex items-center gap-2">
    <UI.Switch id="notifications" bind:checked={enabled} />
    <label for="notifications">Notifications</label>
</div>
```

`checked` is bindable. Add a visible label or `aria-label`; the switch supports `size="sm"` and `size="default"`.

Named exports: `Switch`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/switch/index.ts).

[Official Switch guide](https://www.shadcn-svelte.com/docs/components/switch).
