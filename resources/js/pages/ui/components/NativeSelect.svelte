<script lang="ts">
    import * as NativeSelect from '@/components/ui/native-select';
    let value = $state('one');

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as NativeSelect from '@/components/ui/native-select';
    let value = $state('one');
<\x2fscript>

<div class="flex flex-wrap items-center gap-3">
    <NativeSelect.Root aria-label="Default select" bind:value>
        <NativeSelect.Option value="one">
            Default size
        </NativeSelect.Option><NativeSelect.Option value="two">
            Second option
        </NativeSelect.Option>
    </NativeSelect.Root>
    <NativeSelect.Root aria-label="Small select" size="sm">
        <NativeSelect.Option value="small">Small size</NativeSelect.Option>
    </NativeSelect.Root>
    <NativeSelect.Root aria-label="Disabled select" disabled>
        <NativeSelect.Option value="disabled">Disabled</NativeSelect.Option>
    </NativeSelect.Root>
</div>

<p class="mt-3" role="status">Current value: {value || 'Empty'}</p>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-wrap items-center gap-3">
        <NativeSelect.Root aria-label="Default select" bind:value>
            <NativeSelect.Option value="one">
                Default size
            </NativeSelect.Option><NativeSelect.Option value="two">
                Second option
            </NativeSelect.Option>
        </NativeSelect.Root>
        <NativeSelect.Root aria-label="Small select" size="sm">
            <NativeSelect.Option value="small">Small size</NativeSelect.Option>
        </NativeSelect.Root>
        <NativeSelect.Root aria-label="Disabled select" disabled>
            <NativeSelect.Option value="disabled">Disabled</NativeSelect.Option>
        </NativeSelect.Root>
    </div>

    <p class="mt-3" role="status">Current value: {value || 'Empty'}</p>
</Showcase>
