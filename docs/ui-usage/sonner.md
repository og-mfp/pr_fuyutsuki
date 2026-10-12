# Sonner

`Toaster` is the themed toast container. Import it from `@/components/ui/sonner`. The app layouts already mount one, so page components can call `toast` directly.

```svelte
<script lang="ts">
    import { toast } from 'svelte-sonner';
    import { Button } from '@/components/ui/button';
</script>

<Button onclick={() => toast.success('Saved')}>Show toast</Button>
```

- Use `toast.error(...)` for failed actions and `toast.success(...)` after confirmed success.
- If you build a new layout without the existing app layout, mount `<Toaster />` once in that layout. The wrapper follows the current theme and accepts the underlying Sonner toaster props.
- Export: `Toaster`.
