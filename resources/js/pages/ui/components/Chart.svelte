<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Chart", href: "/admin/ui/chart" }] };
</script>

<script lang="ts">
    import { BarChart } from 'layerchart';
    import * as Chart from '@/components/ui/chart';
    import { Button } from '@/components/ui/button';
    let data = $state([
        { month: 'Jan', count: 20 },
        { month: 'Feb', count: 35 },
        { month: 'Mar', count: 25 },
    ]);
    const config = { count: { label: 'Requests', color: 'var(--chart-1)' } };

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { BarChart } from 'layerchart';
    import * as Chart from '@/components/ui/chart';
    import { Button } from '@/components/ui/button';
    let data = $state([
        { month: 'Jan', count: 20 },
        { month: 'Feb', count: 35 },
        { month: 'Mar', count: 25 },
    ]);
    const config = { count: { label: 'Requests', color: 'var(--chart-1)' } };
<\x2fscript>

<div class="flex flex-col gap-4">
    <Chart.Container {config} class="h-64 w-full">
        <BarChart
            {data}
            x="month"
            y="count"
            series={[
                { key: 'count', label: 'Requests', color: 'var(--chart-1)' },
            ]}
        />
    </Chart.Container><Button
        variant="outline"
        onclick={() =>
            (data = data.map((item) => ({ ...item, count: item.count + 5 })))}
    >
        Add five requests per month
    </Button>
    <p role="status">
        {data.map((item) => item.month + ': ' + item.count).join(', ')}
    </p>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Hover bars for values, change the dataset with the button, or read the text values below the chart."
>
    <div class="flex flex-col gap-4">
        <Chart.Container {config} class="h-64 w-full">
            <BarChart
                {data}
                x="month"
                y="count"
                series={[
                    {
                        key: 'count',
                        label: 'Requests',
                        color: 'var(--chart-1)',
                    },
                ]}
            />
        </Chart.Container><Button
            variant="outline"
            onclick={() =>
                (data = data.map((item) => ({
                    ...item,
                    count: item.count + 5,
                })))}
        >
            Add five requests per month
        </Button>
        <p role="status">
            {data.map((item) => item.month + ': ' + item.count).join(', ')}
        </p>
    </div>
</Showcase>
