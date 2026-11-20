<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Avatar", href: "/admin/ui/avatar" }] };
</script>

<script lang="ts">
    import * as Avatar from '@/components/ui/avatar';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Avatar from '@/components/ui/avatar';
<\x2fscript>

<div class="flex items-center gap-3">
    <Avatar.Root size="sm"><Avatar.Fallback>SM</Avatar.Fallback></Avatar.Root>
    <Avatar.Root><Avatar.Fallback>UI</Avatar.Fallback></Avatar.Root>
    <Avatar.Root size="lg"><Avatar.Fallback>LG</Avatar.Fallback></Avatar.Root>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex items-center gap-3">
        <Avatar.Root size="sm">
            <Avatar.Fallback>SM</Avatar.Fallback>
        </Avatar.Root>
        <Avatar.Root><Avatar.Fallback>UI</Avatar.Fallback></Avatar.Root>
        <Avatar.Root size="lg">
            <Avatar.Fallback>LG</Avatar.Fallback>
        </Avatar.Root>
    </div>
</Showcase>
