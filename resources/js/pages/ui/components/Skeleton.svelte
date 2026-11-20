<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Skeleton", href: "/admin/ui/skeleton" }] };
</script>

<script lang="ts">
    import { Skeleton } from '@/components/ui/skeleton';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Skeleton } from '@/components/ui/skeleton';
<\x2fscript>

<div class="grid max-w-2xl gap-6 sm:grid-cols-2">
    <div class="flex items-center gap-3">
        <Skeleton class="size-10 rounded-full" />
        <div class="flex flex-1 flex-col gap-2">
            <Skeleton class="h-4 w-3/4" /><Skeleton class="h-3 w-1/2" />
        </div>
    </div>
    <div class="flex flex-col gap-3">
        <Skeleton class="h-24 w-full rounded-lg" /><Skeleton
            class="h-4 w-2/3"
        />
    </div>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="grid max-w-2xl gap-6 sm:grid-cols-2">
        <div class="flex items-center gap-3">
            <Skeleton class="size-10 rounded-full" />
            <div class="flex flex-1 flex-col gap-2">
                <Skeleton class="h-4 w-3/4" /><Skeleton class="h-3 w-1/2" />
            </div>
        </div>
        <div class="flex flex-col gap-3">
            <Skeleton class="h-24 w-full rounded-lg" /><Skeleton
                class="h-4 w-2/3"
            />
        </div>
    </div>
</Showcase>
