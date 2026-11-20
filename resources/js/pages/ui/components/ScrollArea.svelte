<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Scroll Area", href: "/admin/ui/scroll-area" }] };
</script>

<script lang="ts">
    import { ScrollArea } from '@/components/ui/scroll-area';
    import { Separator } from '@/components/ui/separator';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const tags = Array.from({ length: 50 }, (_, i) => `v1.2.0-beta.${50 - i}`);
    const usage = `<script lang="ts">
    import { ScrollArea } from '@/components/ui/scroll-area';
    import { Separator } from '@/components/ui/separator';

    const tags = Array.from({ length: 50 }, (_, i) => \`v1.2.0-beta.\${50 - i}\`);
<\x2fscript>

<ScrollArea class="h-72 w-48 rounded-md border">
    <div class="p-4">
        <h4 class="mb-4 text-sm leading-none font-medium">Tags</h4>
        {#each tags as tag (tag)}
            <div class="text-sm">{tag}</div>
            <Separator class="my-2" />
        {/each}
    </div>
</ScrollArea>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <ScrollArea class="h-72 w-48 rounded-md border">
        <div class="p-4">
            <h4 class="mb-4 text-sm leading-none font-medium">Tags</h4>
            {#each tags as tag (tag)}
                <div class="text-sm">{tag}</div>
                <Separator class="my-2" />
            {/each}
        </div>
    </ScrollArea>
</Showcase>
