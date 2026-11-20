<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Toggle Group", href: "/admin/ui/toggle-group" }] };
</script>

<script lang="ts">
    import * as ToggleGroup from '@/components/ui/toggle-group';

    let alignment = $state('left');
    let formatting = $state(['bold']);

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as ToggleGroup from '@/components/ui/toggle-group';

    let alignment = $state('left');
    let formatting = $state(['bold']);
<\x2fscript>

<div class="flex flex-wrap items-start gap-5">
    <ToggleGroup.Root
        type="single"
        variant="outline"
        bind:value={alignment}
        aria-label="Alignment"
    >
        <ToggleGroup.Item value="left">Left</ToggleGroup.Item><ToggleGroup.Item
            value="center"
        >
            Center
        </ToggleGroup.Item><ToggleGroup.Item value="right">
            Right
        </ToggleGroup.Item>
    </ToggleGroup.Root>
    <ToggleGroup.Root
        type="multiple"
        variant="outline"
        spacing={1}
        bind:value={formatting}
        aria-label="Formatting"
    >
        <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item><ToggleGroup.Item
            value="italic"
        >
            Italic
        </ToggleGroup.Item>
    </ToggleGroup.Root>
    <ToggleGroup.Root type="single" orientation="vertical" variant="outline">
        <ToggleGroup.Item value="top">Top</ToggleGroup.Item><ToggleGroup.Item
            value="bottom"
        >
            Bottom
        </ToggleGroup.Item>
    </ToggleGroup.Root>
    <ToggleGroup.Root
        type="single"
        size="sm"
        disabled
        aria-label="Disabled options"
    >
        <ToggleGroup.Item value="one">One</ToggleGroup.Item><ToggleGroup.Item
            value="two"
        >
            Two
        </ToggleGroup.Item>
    </ToggleGroup.Root>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-wrap items-start gap-5">
        <ToggleGroup.Root
            type="single"
            variant="outline"
            bind:value={alignment}
            aria-label="Alignment"
        >
            <ToggleGroup.Item value="left">
                Left
            </ToggleGroup.Item><ToggleGroup.Item value="center">
                Center
            </ToggleGroup.Item><ToggleGroup.Item value="right">
                Right
            </ToggleGroup.Item>
        </ToggleGroup.Root>
        <ToggleGroup.Root
            type="multiple"
            variant="outline"
            spacing={1}
            bind:value={formatting}
            aria-label="Formatting"
        >
            <ToggleGroup.Item value="bold">
                Bold
            </ToggleGroup.Item><ToggleGroup.Item value="italic">
                Italic
            </ToggleGroup.Item>
        </ToggleGroup.Root>
        <ToggleGroup.Root
            type="single"
            orientation="vertical"
            variant="outline"
        >
            <ToggleGroup.Item value="top">
                Top
            </ToggleGroup.Item><ToggleGroup.Item value="bottom">
                Bottom
            </ToggleGroup.Item>
        </ToggleGroup.Root>
        <ToggleGroup.Root
            type="single"
            size="sm"
            disabled
            aria-label="Disabled options"
        >
            <ToggleGroup.Item value="one">
                One
            </ToggleGroup.Item><ToggleGroup.Item value="two">
                Two
            </ToggleGroup.Item>
        </ToggleGroup.Root>
    </div>
</Showcase>
