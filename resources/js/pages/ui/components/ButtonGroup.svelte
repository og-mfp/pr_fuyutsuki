<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Button Group", href: "/admin/ui/button-group" }] };
</script>

<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as ButtonGroup from '@/components/ui/button-group';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as ButtonGroup from '@/components/ui/button-group';
<\x2fscript>

<div class="flex flex-wrap items-start gap-6">
    <ButtonGroup.Root>
        <Button variant="outline">Left</Button><Button variant="outline">
            Center
        </Button><Button variant="outline">Right</Button>
    </ButtonGroup.Root>
    <ButtonGroup.Root orientation="vertical">
        <Button variant="outline">Top</Button><Button variant="outline">
            Middle
        </Button><Button variant="outline">Bottom</Button>
    </ButtonGroup.Root>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-wrap items-start gap-6">
        <ButtonGroup.Root>
            <Button variant="outline">Left</Button><Button variant="outline">
                Center
            </Button><Button variant="outline">Right</Button>
        </ButtonGroup.Root>
        <ButtonGroup.Root orientation="vertical">
            <Button variant="outline">Top</Button><Button variant="outline">
                Middle
            </Button><Button variant="outline">Bottom</Button>
        </ButtonGroup.Root>
    </div>
</Showcase>
