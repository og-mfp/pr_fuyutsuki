<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Item", href: "/admin/ui/item" }] };
</script>

<script lang="ts">
    import * as Item from '@/components/ui/item';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Item from '@/components/ui/item';
<\x2fscript>

<div class="flex max-w-lg flex-col gap-2">
    <Item.Root>
        <Item.Content>
            <Item.Title>Default item</Item.Title><Item.Description>
                Transparent container.
            </Item.Description>
        </Item.Content>
    </Item.Root>
    <Item.Root variant="outline">
        <Item.Content>
            <Item.Title>Outline item</Item.Title><Item.Description>
                Visible border.
            </Item.Description>
        </Item.Content>
    </Item.Root>
    <Item.Root variant="muted">
        <Item.Content>
            <Item.Title>Muted item</Item.Title><Item.Description>
                Subtle background.
            </Item.Description>
        </Item.Content>
    </Item.Root>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex max-w-lg flex-col gap-2">
        <Item.Root>
            <Item.Content>
                <Item.Title>Default item</Item.Title><Item.Description>
                    Transparent container.
                </Item.Description>
            </Item.Content>
        </Item.Root>
        <Item.Root variant="outline">
            <Item.Content>
                <Item.Title>Outline item</Item.Title><Item.Description>
                    Visible border.
                </Item.Description>
            </Item.Content>
        </Item.Root>
        <Item.Root variant="muted">
            <Item.Content>
                <Item.Title>Muted item</Item.Title><Item.Description>
                    Subtle background.
                </Item.Description>
            </Item.Content>
        </Item.Root>
    </div>
</Showcase>
