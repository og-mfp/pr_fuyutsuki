<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Badge", href: "/admin/ui/badge" }] };
</script>

<script lang="ts">
    import { Badge } from '@/components/ui/badge';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Badge } from '@/components/ui/badge';
<\x2fscript>

<div class="flex flex-wrap gap-2">
    <Badge>Default</Badge><Badge variant="secondary">Secondary</Badge><Badge
        variant="destructive"
    >
        Destructive
    </Badge><Badge variant="outline">Outline</Badge><Badge variant="ghost">
        Ghost
    </Badge><Badge variant="link">Link</Badge>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-wrap gap-2">
        <Badge>Default</Badge><Badge variant="secondary">Secondary</Badge><Badge
            variant="destructive"
        >
            Destructive
        </Badge><Badge variant="outline">Outline</Badge><Badge variant="ghost">
            Ghost
        </Badge><Badge variant="link">Link</Badge>
    </div>
</Showcase>
