# Slider

Choose a value on a continuous range. Import from `@/components/ui/slider`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/slider';
    let volume = $state(50);
</script>

<UI.Slider type="single" bind:value={volume} min={0} max={100} step={1} aria-label="Volume" />
```

`value` is bindable. Set `min`, `max`, and `step` for the scale; use `orientation="vertical"` for a vertical slider.

Named exports: `Slider`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/slider/index.ts).

[Official Slider guide](https://www.shadcn-svelte.com/docs/components/slider).
