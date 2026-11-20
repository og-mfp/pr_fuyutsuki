<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Separator", href: "/admin/ui/separator" }] };
</script>

<script lang="ts">
    import { Separator } from '@/components/ui/separator';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Separator } from '@/components/ui/separator';
<\x2fscript>

<div class="flex max-w-sm flex-col gap-6 text-sm">
    <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-1.5">
            <div class="leading-none font-medium">shadcn/ui</div>
            <div class="text-muted-foreground">
                The Foundation for your Design System
            </div>
        </div>
        <Separator />
        <div>
            A set of beautifully designed components that you can customize,
            extend, and build on.
        </div>
    </div>

    <div class="flex h-5 items-center gap-4">
        <div>Blog</div>
        <Separator orientation="vertical" />
        <div>Docs</div>
        <Separator orientation="vertical" />
        <div>Source</div>
    </div>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex max-w-sm flex-col gap-6 text-sm">
        <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1.5">
                <div class="leading-none font-medium">shadcn/ui</div>
                <div class="text-muted-foreground">
                    The Foundation for your Design System
                </div>
            </div>
            <Separator />
            <div>
                A set of beautifully designed components that you can customize,
                extend, and build on.
            </div>
        </div>

        <div class="flex h-5 items-center gap-4">
            <div>Blog</div>
            <Separator orientation="vertical" />
            <div>Docs</div>
            <Separator orientation="vertical" />
            <div>Source</div>
        </div>
    </div>
</Showcase>
