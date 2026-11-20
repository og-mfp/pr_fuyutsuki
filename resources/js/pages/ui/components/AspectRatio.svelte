<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Aspect Ratio", href: "/admin/ui/aspect-ratio" }] };
</script>

<script lang="ts">
    import { AspectRatio } from '@/components/ui/aspect-ratio';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { AspectRatio } from '@/components/ui/aspect-ratio';
<\x2fscript>

<div class="grid max-w-2xl gap-4 sm:grid-cols-2">
    <AspectRatio
        ratio={16 / 9}
        class="rounded-lg bg-muted flex items-center justify-center"
    >
        16:9
    </AspectRatio>
    <AspectRatio
        ratio={1}
        class="max-w-48 rounded-lg bg-muted flex items-center justify-center"
    >
        1:1
    </AspectRatio>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="grid max-w-2xl gap-4 sm:grid-cols-2">
        <AspectRatio
            ratio={16 / 9}
            class="rounded-lg bg-muted flex items-center justify-center"
        >
            16:9
        </AspectRatio>
        <AspectRatio
            ratio={1}
            class="max-w-48 rounded-lg bg-muted flex items-center justify-center"
        >
            1:1
        </AspectRatio>
    </div>
</Showcase>
