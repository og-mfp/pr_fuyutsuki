# Collapsible

Use a collapsible section to reveal optional content. Import from `@/components/ui/collapsible`.

```svelte
<script lang="ts">
    import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
    let open = $state(false);
</script>

<Collapsible bind:open>
    <CollapsibleTrigger>Advanced settings</CollapsibleTrigger>
    <CollapsibleContent>Additional options go here.</CollapsibleContent>
</Collapsible>
```

- `open` is bindable if other UI needs to control the section.
- `CollapsibleTrigger` supplies keyboard interaction and expanded state; keep it as the control for `CollapsibleContent`.
- Exports: `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent`, plus `Root`, `Trigger`, `Content` aliases.
