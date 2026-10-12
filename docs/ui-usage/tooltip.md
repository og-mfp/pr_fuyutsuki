# Tooltip

Use a tooltip for brief contextual help. Import from `@/components/ui/tooltip`.

```svelte
<script lang="ts">
    import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
</script>

<Tooltip>
    <TooltipTrigger aria-label="Help with status">?</TooltipTrigger>
    <TooltipContent side="top">A draft is visible only to your team.</TooltipContent>
</Tooltip>
```

- `Tooltip` supports `bind:open`. `TooltipContent` is portaled automatically and accepts placement props such as `side` and `sideOffset`.
- Use `TooltipProvider` to configure shared behavior such as `delayDuration`; `TooltipPortal` is also exported for custom compositions.
- A tooltip does not replace the accessible name of an icon-only trigger.
- Exports: `Tooltip`, `TooltipTrigger`, `TooltipContent`, `TooltipProvider`, `TooltipPortal`, plus `Root`, `Trigger`, `Content`, `Provider`, `Portal` aliases.
