<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Input Group", href: "/admin/ui/input-group" }] };
</script>

<script lang="ts">
    import * as InputGroup from '@/components/ui/input-group';
    let value = $state('');

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as InputGroup from '@/components/ui/input-group';
    let value = $state('');
<\x2fscript>

<div class="flex max-w-md flex-col gap-3">
    <InputGroup.Root>
        <InputGroup.Addon>https://</InputGroup.Addon><InputGroup.Input
            bind:value
            aria-label="Website"
            placeholder="example.com"
        />
    </InputGroup.Root>
    <InputGroup.Root>
        <InputGroup.Input
            aria-label="Search"
            placeholder="Search"
        /><InputGroup.Addon align="inline-end">⌕</InputGroup.Addon>
    </InputGroup.Root>
</div>

<p class="mt-3" role="status">Current value: {value || 'Empty'}</p>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex max-w-md flex-col gap-3">
        <InputGroup.Root>
            <InputGroup.Addon>https://</InputGroup.Addon><InputGroup.Input
                bind:value
                aria-label="Website"
                placeholder="example.com"
            />
        </InputGroup.Root>
        <InputGroup.Root>
            <InputGroup.Input
                aria-label="Search"
                placeholder="Search"
            /><InputGroup.Addon align="inline-end">⌕</InputGroup.Addon>
        </InputGroup.Root>
    </div>

    <p class="mt-3" role="status">Current value: {value || 'Empty'}</p>
</Showcase>
