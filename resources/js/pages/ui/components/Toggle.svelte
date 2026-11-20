<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Toggle", href: "/admin/ui/toggle" }] };
</script>

<script lang="ts">
    import { Toggle } from '@/components/ui/toggle';

    let pressed = $state(true);

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Toggle } from '@/components/ui/toggle';

    let pressed = $state(true);
<\x2fscript>

<div class="flex flex-wrap items-center gap-2">
    <Toggle aria-label="Default toggle">Default</Toggle><Toggle
        aria-label="Outline toggle"
        variant="outline"
    >
        Outline
    </Toggle><Toggle aria-label="Pressed toggle" bind:pressed>
        Pressed: {pressed ? 'on' : 'off'}
    </Toggle><Toggle aria-label="Small toggle" size="sm">Small</Toggle><Toggle
        aria-label="Large toggle"
        size="lg"
    >
        Large
    </Toggle><Toggle aria-label="Disabled toggle" disabled>Disabled</Toggle>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-wrap items-center gap-2">
        <Toggle aria-label="Default toggle">Default</Toggle><Toggle
            aria-label="Outline toggle"
            variant="outline"
        >
            Outline
        </Toggle><Toggle aria-label="Pressed toggle" bind:pressed>
            Pressed: {pressed ? 'on' : 'off'}
        </Toggle><Toggle aria-label="Small toggle" size="sm">
            Small
        </Toggle><Toggle aria-label="Large toggle" size="lg">
            Large
        </Toggle><Toggle aria-label="Disabled toggle" disabled>Disabled</Toggle>
    </div>
</Showcase>
