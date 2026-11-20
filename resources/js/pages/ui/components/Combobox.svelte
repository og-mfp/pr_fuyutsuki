<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Combobox", href: "/admin/ui/combobox" }] };
</script>

<script lang="ts">
    import * as Select from '@/components/ui/select';
    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';

    let { component }: { component: CatalogEntry } = $props();
    const options = [
        { value: 'laravel', label: 'Laravel' },
        { value: 'svelte', label: 'Svelte' },
        { value: 'typescript', label: 'TypeScript' },
    ];
    let value = $state('');
    const usage = `<script lang="ts">
    import * as Select from '@/components/ui/select';
    const options = [
        { value: 'laravel', label: 'Laravel' },
        { value: 'svelte', label: 'Svelte' },
        { value: 'typescript', label: 'TypeScript' },
    ];
    let value = $state('');
<\x2fscript>

<Select.Searchable
    {options}
    bind:value
    name="technology"
    placeholder="Choose technology"
    searchPlaceholder="Search technologies"
/>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Open the select, type to filter options, then use arrow keys and Enter. Choosing an option returns focus to the trigger."
>
    <div class="max-w-sm space-y-3">
        <Select.Searchable
            {options}
            bind:value
            name="technology"
            placeholder="Choose technology"
            searchPlaceholder="Search technologies"
        />
        <p role="status">Selected: {options.find((option) => option.value === value)?.label ?? 'None'}</p>
    </div>
</Showcase>
