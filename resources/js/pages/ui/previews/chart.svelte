<script lang="ts">
    import { ChartContainer } from '@/components/ui/chart';
</script>

<ChartContainer config={{ sample: { label: 'Sample', color: 'var(--chart-1)' } }} class="max-w-sm"><div class="flex h-full w-full items-end justify-center gap-4 p-6">{#each [40, 70, 55, 90] as height}<div class="w-10 rounded-t bg-primary" style={`height:${height}%`}></div>{/each}</div></ChartContainer>
