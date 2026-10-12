# Badge

Use a badge for a short status or category. Import from `@/components/ui/badge`.

```svelte
<script lang="ts">
    import { Badge } from '@/components/ui/badge';
</script>

<Badge variant="secondary">Active</Badge>
<Badge variant="outline">Draft</Badge>
```

- Variants: `default`, `secondary`, `destructive`, `outline`, `ghost`, `link`.
- Without `href`, it renders a `span`; with `href`, it renders an anchor. Use an actual button for actions.
- Exports: `Badge`, `badgeVariants`, `BadgeVariant`.
