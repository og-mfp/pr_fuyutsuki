# Spinner

Use `Spinner` inside an action that is currently processing. Import from `@/components/ui/spinner`.

```svelte
<script lang="ts">
    import { Button } from '@/components/ui/button';
    import { Spinner } from '@/components/ui/spinner';
    let processing = $state(false);
</script>

<Button type="submit" disabled={processing}>
    {#if processing}<Spinner />{/if}
    Save
</Button>
```

- The spinner defaults to `role="status"` and `aria-label="Loading"`; override the label when the context needs a more specific announcement.
- `class` controls icon size; the default is `size-4` with rotation animation.
- Export: `Spinner`.
