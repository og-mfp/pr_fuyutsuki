# Alert

Use an alert for a message that should remain visible in the page. Import from `@/components/ui/alert`.

```svelte
<script lang="ts">
    import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
</script>

<Alert variant="destructive">
    <AlertTitle>Could not save</AlertTitle>
    <AlertDescription>Check the fields and try again.</AlertDescription>
</Alert>
```

- `Alert` variants: `default` and `destructive`. The root renders a `div` with `role="alert"`.
- `AlertAction` adds an action area in the top-right corner.
- Exports: `Alert`, `AlertTitle`, `AlertDescription`, `AlertAction`, `alertVariants`, `AlertVariant`. The parts also have short `Root`, `Title`, `Description`, and `Action` aliases.
- For a list of validation errors, the project already has `@/components/AlertError.svelte` built from these parts.
