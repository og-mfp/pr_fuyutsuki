<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Sheet", href: "/admin/ui/sheet" }] };
</script>

<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Sheet from '@/components/ui/sheet';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Sheet from '@/components/ui/sheet';
<\x2fscript>

<div class="flex flex-wrap gap-2">
    <Sheet.Root>
        <Sheet.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Open top sheet</Button>{/snippet}</Sheet.Trigger>
        <Sheet.Content side="top">
            <Sheet.Header><Sheet.Title>Example sheet</Sheet.Title><Sheet.Description>This panel opens from the top edge.</Sheet.Description></Sheet.Header>
            <Sheet.Footer><Sheet.Close>{#snippet child({ props })}<Button variant="outline" {...props}>Close</Button>{/snippet}</Sheet.Close></Sheet.Footer>
        </Sheet.Content>
    </Sheet.Root>
    <Sheet.Root>
        <Sheet.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Open right sheet</Button>{/snippet}</Sheet.Trigger>
        <Sheet.Content side="right">
            <Sheet.Header><Sheet.Title>Example sheet</Sheet.Title><Sheet.Description>This panel opens from the right edge.</Sheet.Description></Sheet.Header>
            <Sheet.Footer><Sheet.Close>{#snippet child({ props })}<Button variant="outline" {...props}>Close</Button>{/snippet}</Sheet.Close></Sheet.Footer>
        </Sheet.Content>
    </Sheet.Root>
    <Sheet.Root>
        <Sheet.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Open bottom sheet</Button>{/snippet}</Sheet.Trigger>
        <Sheet.Content side="bottom">
            <Sheet.Header><Sheet.Title>Example sheet</Sheet.Title><Sheet.Description>This panel opens from the bottom edge.</Sheet.Description></Sheet.Header>
            <Sheet.Footer><Sheet.Close>{#snippet child({ props })}<Button variant="outline" {...props}>Close</Button>{/snippet}</Sheet.Close></Sheet.Footer>
        </Sheet.Content>
    </Sheet.Root>
    <Sheet.Root>
        <Sheet.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Open left sheet</Button>{/snippet}</Sheet.Trigger>
        <Sheet.Content side="left">
            <Sheet.Header><Sheet.Title>Example sheet</Sheet.Title><Sheet.Description>This panel opens from the left edge.</Sheet.Description></Sheet.Header>
            <Sheet.Footer><Sheet.Close>{#snippet child({ props })}<Button variant="outline" {...props}>Close</Button>{/snippet}</Sheet.Close></Sheet.Footer>
        </Sheet.Content>
    </Sheet.Root>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-wrap gap-2">
        <Sheet.Root>
            <Sheet.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Open top sheet</Button>{/snippet}</Sheet.Trigger>
            <Sheet.Content side="top">
                <Sheet.Header><Sheet.Title>Example sheet</Sheet.Title><Sheet.Description>This panel opens from the top edge.</Sheet.Description></Sheet.Header>
                <Sheet.Footer><Sheet.Close>{#snippet child({ props })}<Button variant="outline" {...props}>Close</Button>{/snippet}</Sheet.Close></Sheet.Footer>
            </Sheet.Content>
        </Sheet.Root>
        <Sheet.Root>
            <Sheet.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Open right sheet</Button>{/snippet}</Sheet.Trigger>
            <Sheet.Content side="right">
                <Sheet.Header><Sheet.Title>Example sheet</Sheet.Title><Sheet.Description>This panel opens from the right edge.</Sheet.Description></Sheet.Header>
                <Sheet.Footer><Sheet.Close>{#snippet child({ props })}<Button variant="outline" {...props}>Close</Button>{/snippet}</Sheet.Close></Sheet.Footer>
            </Sheet.Content>
        </Sheet.Root>
        <Sheet.Root>
            <Sheet.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Open bottom sheet</Button>{/snippet}</Sheet.Trigger>
            <Sheet.Content side="bottom">
                <Sheet.Header><Sheet.Title>Example sheet</Sheet.Title><Sheet.Description>This panel opens from the bottom edge.</Sheet.Description></Sheet.Header>
                <Sheet.Footer><Sheet.Close>{#snippet child({ props })}<Button variant="outline" {...props}>Close</Button>{/snippet}</Sheet.Close></Sheet.Footer>
            </Sheet.Content>
        </Sheet.Root>
        <Sheet.Root>
            <Sheet.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Open left sheet</Button>{/snippet}</Sheet.Trigger>
            <Sheet.Content side="left">
                <Sheet.Header><Sheet.Title>Example sheet</Sheet.Title><Sheet.Description>This panel opens from the left edge.</Sheet.Description></Sheet.Header>
                <Sheet.Footer><Sheet.Close>{#snippet child({ props })}<Button variant="outline" {...props}>Close</Button>{/snippet}</Sheet.Close></Sheet.Footer>
            </Sheet.Content>
        </Sheet.Root>
    </div>
</Showcase>
