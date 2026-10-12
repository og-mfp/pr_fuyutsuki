# Separator

Use a separator to divide related sections. Import from `@/components/ui/separator`.

```svelte
<script lang="ts">
    import { Separator } from '@/components/ui/separator';
</script>

<div>Account</div>
<Separator class="my-4" />
<div>Security</div>
```

- The default orientation is horizontal. Use `orientation="vertical"` in a container with a defined height.
- The component wraps the Bits UI separator and accepts its native primitive props plus `class`.
- Exports: `Separator` and `Root`.
