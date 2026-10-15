# Native Select

A styled native HTML select element with consistent design system integration.

Showcase: `/admin/ui/native-select`. Source: [ui/components/NativeSelect.svelte](../../resources/js/pages/ui/components/NativeSelect.svelte).

[Official documentation](https://shadcn-svelte.com/docs/components/native-select). Check the installed barrel for all exported parts.

```svelte
<script lang="ts">
    import * as NativeSelect from '@/components/ui/native-select';
    let value = $state('one');
</script>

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
```
