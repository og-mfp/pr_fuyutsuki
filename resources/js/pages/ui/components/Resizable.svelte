<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Resizable", href: "/admin/ui/resizable" }] };
</script>

<script lang="ts">
    import * as Resizable from '@/components/ui/resizable';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Resizable from '@/components/ui/resizable';
<\x2fscript>

<Resizable.PaneGroup
    direction="horizontal"
    class="min-h-32 max-w-md rounded-lg border"
>
    <Resizable.Pane defaultSize={50}>
        <div class="p-4">Left</div>
    </Resizable.Pane><Resizable.Handle withHandle /><Resizable.Pane
        defaultSize={50}
    >
        <div class="p-4">Right</div>
    </Resizable.Pane>
</Resizable.PaneGroup>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Focus the divider and use arrow keys, or drag it, to resize the panes."
>
    <Resizable.PaneGroup
        direction="horizontal"
        class="min-h-32 max-w-md rounded-lg border"
    >
        <Resizable.Pane defaultSize={50}>
            <div class="p-4">Left</div>
        </Resizable.Pane><Resizable.Handle withHandle /><Resizable.Pane
            defaultSize={50}
        >
            <div class="p-4">Right</div>
        </Resizable.Pane>
    </Resizable.PaneGroup>
</Showcase>
