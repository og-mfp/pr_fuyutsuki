# Chart

Style a LayerChart visualization with project colors. Import from `@/components/ui/chart`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/chart';
</script>

<UI.ChartContainer config={{ visits: { label: 'Visits', color: 'var(--chart-1)' } }}>
    <p>Render your LayerChart visualization here.</p>
</UI.ChartContainer>
```

`ChartContainer` supplies theme variables and chart context; render a `layerchart` visualization inside it. `ChartTooltip` uses that context. Keep large charts route scoped.

Named exports: `Container`, `Tooltip`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/chart/index.ts).

[Official Chart guide](https://www.shadcn-svelte.com/docs/components/chart).
