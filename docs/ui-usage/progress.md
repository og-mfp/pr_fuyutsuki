# Progress

Show completion of a known task. Import from `@/components/ui/progress`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/progress';
</script>

<UI.Progress value={40} max={100} aria-label="Upload progress" />
```

`value` and `max` drive the filled bar. Use an accessible label that names the task.

Named exports: `Progress`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/progress/index.ts).

[Official Progress guide](https://www.shadcn-svelte.com/docs/components/progress).
