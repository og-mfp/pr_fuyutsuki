<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Button", href: "/admin/ui/button" }] };
</script>

<script lang="ts">
    import { Button } from '@/components/ui/button';
    import { Spinner } from '@/components/ui/spinner';
    let clicks = $state(0);

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Button } from '@/components/ui/button';
    import { Spinner } from '@/components/ui/spinner';
    let clicks = $state(0);
<\x2fscript>

<div class="flex flex-col gap-4">
    <div class="flex flex-wrap gap-2">
        <Button onclick={() => clicks++}>Default</Button>
        <Button variant="secondary" onclick={() => clicks++}>Secondary</Button>
        <Button variant="outline" onclick={() => clicks++}>Outline</Button>
        <Button variant="ghost" onclick={() => clicks++}>Ghost</Button>
        <Button variant="destructive" onclick={() => clicks++}>Destructive</Button>
        <Button variant="link" onclick={() => clicks++}>Link</Button>
    </div>
    <div class="flex flex-wrap items-center gap-2">
        <Button size="xs" onclick={() => clicks++}>Extra small</Button>
        <Button size="sm" onclick={() => clicks++}>Small</Button>
        <Button onclick={() => clicks++}>Default size</Button>
        <Button size="lg" onclick={() => clicks++}>Large</Button>
        <Button disabled>Disabled</Button><Button disabled>
            <Spinner data-icon="inline-start" />Saving
        </Button>
    </div>
    <div class="flex w-32 flex-wrap"><Button onclick={() => clicks++}>A longer button label that wraps</Button></div>
    <p role="status">Button clicks: {clicks}</p>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-col gap-4">
        <div class="flex flex-wrap gap-2">
            <Button onclick={() => clicks++}>Default</Button>
            <Button variant="secondary" onclick={() => clicks++}>Secondary</Button>
            <Button variant="outline" onclick={() => clicks++}>Outline</Button>
            <Button variant="ghost" onclick={() => clicks++}>Ghost</Button>
            <Button variant="destructive" onclick={() => clicks++}>Destructive</Button>
            <Button variant="link" onclick={() => clicks++}>Link</Button>
        </div>
        <div class="flex flex-wrap items-center gap-2">
            <Button size="xs" onclick={() => clicks++}>Extra small</Button>
            <Button size="sm" onclick={() => clicks++}>Small</Button>
            <Button onclick={() => clicks++}>Default size</Button>
            <Button size="lg" onclick={() => clicks++}>Large</Button>
            <Button disabled>Disabled</Button><Button
                disabled
            >
                <Spinner data-icon="inline-start" />Saving
            </Button>
        </div>
        <div class="flex w-32 flex-wrap"><Button onclick={() => clicks++}>A longer button label that wraps</Button></div>
        <p role="status">Button clicks: {clicks}</p>
    </div>
</Showcase>
