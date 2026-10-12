# Button

Use `Button` for actions. Import from `@/components/ui/button`.

```svelte
<script lang="ts">
    import { Button } from '@/components/ui/button';
</script>

<Button type="submit">Save</Button>
<Button variant="outline" onclick={() => console.log('Cancel')}>Cancel</Button>
<Button size="icon" aria-label="More options">⋯</Button>
<Button href="/help" variant="link">Help</Button>
```

- Variants: `default`, `outline`, `secondary`, `ghost`, `destructive`, `link`.
- Sizes: `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`.
- Without `href`, it renders a native button with `type="button"` by default. Set `type="submit"` in forms. With `href`, it renders an anchor. There is no `asChild` prop.
- For an Inertia `Link`, apply `buttonVariants()` to its `class`; `resources/js/layouts/settings/Layout.svelte` does this.
- Exports: `Button`, `buttonVariants`, `ButtonProps` (also `Props`), `ButtonSize`, `ButtonVariant`, and `Root`.
