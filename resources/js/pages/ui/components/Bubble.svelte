<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Bubble", href: "/admin/ui/bubble" }] };
</script>

<script lang="ts">
    import * as Bubble from '@/components/ui/bubble';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Bubble from '@/components/ui/bubble';
<\x2fscript>

<div class="flex flex-col gap-4">
    <Bubble.Root><Bubble.Content>Default message bubble</Bubble.Content></Bubble.Root>
    <Bubble.Root variant="secondary"><Bubble.Content>Secondary message bubble</Bubble.Content></Bubble.Root>
    <Bubble.Root variant="muted"><Bubble.Content>Muted message bubble</Bubble.Content></Bubble.Root>
    <Bubble.Root variant="tinted"><Bubble.Content>Tinted message bubble</Bubble.Content></Bubble.Root>
    <Bubble.Root variant="outline"><Bubble.Content>Outline message bubble</Bubble.Content></Bubble.Root>
    <Bubble.Root variant="ghost"><Bubble.Content>Ghost message bubble</Bubble.Content></Bubble.Root>
    <Bubble.Root variant="destructive"><Bubble.Content>Destructive message bubble</Bubble.Content></Bubble.Root>
    <Bubble.Root align="end">
        <Bubble.Content>Aligned to the end</Bubble.Content>
    </Bubble.Root>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-col gap-4">
        <Bubble.Root><Bubble.Content>Default message bubble</Bubble.Content></Bubble.Root>
        <Bubble.Root variant="secondary"><Bubble.Content>Secondary message bubble</Bubble.Content></Bubble.Root>
        <Bubble.Root variant="muted"><Bubble.Content>Muted message bubble</Bubble.Content></Bubble.Root>
        <Bubble.Root variant="tinted"><Bubble.Content>Tinted message bubble</Bubble.Content></Bubble.Root>
        <Bubble.Root variant="outline"><Bubble.Content>Outline message bubble</Bubble.Content></Bubble.Root>
        <Bubble.Root variant="ghost"><Bubble.Content>Ghost message bubble</Bubble.Content></Bubble.Root>
        <Bubble.Root variant="destructive"><Bubble.Content>Destructive message bubble</Bubble.Content></Bubble.Root>
        <Bubble.Root align="end">
            <Bubble.Content>Aligned to the end</Bubble.Content>
        </Bubble.Root>
    </div>
</Showcase>
