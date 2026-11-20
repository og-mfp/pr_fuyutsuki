<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Card", href: "/admin/ui/card" }] };
</script>

<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Card from '@/components/ui/card';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Card from '@/components/ui/card';
<\x2fscript>

<div class="grid max-w-2xl gap-4 sm:grid-cols-2">
    <Card.Root>
        <Card.Header>
            <Card.Title>Basic card</Card.Title><Card.Description>
                A short description.
            </Card.Description>
        </Card.Header><Card.Content>Card content goes here.</Card.Content>
    </Card.Root>
    <Card.Root>
        <Card.Header>
            <Card.Title>Card with footer</Card.Title><Card.Description>
                Useful for actions.
            </Card.Description>
        </Card.Header><Card.Content>
            Additional content.
        </Card.Content><Card.Footer>
            <Button size="sm">Continue</Button>
        </Card.Footer>
    </Card.Root>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="grid max-w-2xl gap-4 sm:grid-cols-2">
        <Card.Root>
            <Card.Header>
                <Card.Title>Basic card</Card.Title><Card.Description>
                    A short description.
                </Card.Description>
            </Card.Header><Card.Content>Card content goes here.</Card.Content>
        </Card.Root>
        <Card.Root>
            <Card.Header>
                <Card.Title>Card with footer</Card.Title><Card.Description>
                    Useful for actions.
                </Card.Description>
            </Card.Header><Card.Content>
                Additional content.
            </Card.Content><Card.Footer>
                <Button size="sm">Continue</Button>
            </Card.Footer>
        </Card.Root>
    </div>
</Showcase>
