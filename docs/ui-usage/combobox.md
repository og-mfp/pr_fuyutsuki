# Combobox

Searchable select for choosing one option. The menu input filters options as the user types.

Showcase: `/admin/ui/combobox`. Source: [ui/components/Combobox.svelte](../../resources/js/pages/ui/components/Combobox.svelte).

```svelte
<script lang="ts">
    import * as Select from '@/components/ui/select';
    const options = [
        { value: 'laravel', label: 'Laravel' },
        { value: 'svelte', label: 'Svelte' },
    ];
    let value = $state('');
</script>

<Select.Searchable
    {options}
    bind:value
    name="technology"
    placeholder="Choose technology"
    searchPlaceholder="Search technologies"
/>
```
