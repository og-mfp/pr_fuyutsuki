<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Progress", href: "/admin/ui/progress" }] };
</script>

<script lang="ts">
    import { Progress } from '@/components/ui/progress';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Progress } from '@/components/ui/progress';
<\x2fscript>

<div class="flex max-w-md flex-col gap-4">
    <div class="flex flex-col gap-1">
        <span class="text-muted-foreground text-xs">25%</span>
        <Progress value={25} />
    </div>
    <div class="flex flex-col gap-1">
        <span class="text-muted-foreground text-xs">65%</span>
        <Progress value={65} />
    </div>
    <div class="flex flex-col gap-1">
        <span class="text-muted-foreground text-xs">Complete</span>
        <Progress value={100} />
    </div>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex max-w-md flex-col gap-4">
        <div class="flex flex-col gap-1">
            <span class="text-muted-foreground text-xs">25%</span>
            <Progress value={25} />
        </div>
        <div class="flex flex-col gap-1">
            <span class="text-muted-foreground text-xs">65%</span>
            <Progress value={65} />
        </div>
        <div class="flex flex-col gap-1">
            <span class="text-muted-foreground text-xs">Complete</span>
            <Progress value={100} />
        </div>
    </div>
</Showcase>
