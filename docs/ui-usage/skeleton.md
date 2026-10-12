# Skeleton

Use a skeleton when the shape of loading content is known. Import from `@/components/ui/skeleton`.

```svelte
<script lang="ts">
    import { Skeleton } from '@/components/ui/skeleton';
</script>

<div aria-busy="true" aria-label="Loading profile">
    <Skeleton class="mb-3 size-10 rounded-full" />
    <Skeleton class="h-4 w-40" />
</div>
```

- The component is a styled, animated `div`; set its dimensions with `class`.
- Describe the loading region to assistive technology when the skeleton replaces meaningful content.
- Exports: `Skeleton` and `Root`.
