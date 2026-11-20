<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Slider", href: "/admin/ui/slider" }] };
</script>

<script lang="ts">
    import { Slider } from '@/components/ui/slider';
    let value = $state(50);

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Slider } from '@/components/ui/slider';
    let value = $state(50);
<\x2fscript>

<div class="flex max-w-md flex-col gap-6">
    <Slider type="single" bind:value aria-label="Single value" />
    <Slider type="single" value={50} step={10} aria-label="Stepper" />
    <Slider type="multiple" value={[25, 75]} aria-label="Range" />
    <Slider type="single" value={40} aria-label="Disabled" disabled />
</div>

<p class="mt-3" role="status">Current value: {value || 'Empty'}</p>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex max-w-md flex-col gap-6">
        <Slider type="single" bind:value aria-label="Single value" />
        <Slider type="single" value={50} step={10} aria-label="Stepper" />
        <Slider type="multiple" value={[25, 75]} aria-label="Range" />
        <Slider type="single" value={40} aria-label="Disabled" disabled />
    </div>

    <p class="mt-3" role="status">Current value: {value || 'Empty'}</p>
</Showcase>
