# Input Group

Add addons, buttons, and helper content to inputs.

Showcase: `/admin/ui/input-group`. Source: [ui/components/InputGroup.svelte](../../resources/js/pages/ui/components/InputGroup.svelte).

[Official documentation](https://shadcn-svelte.com/docs/components/input-group). Check the installed barrel for all exported parts.

```svelte
<script lang="ts">
    import * as InputGroup from '@/components/ui/input-group';
    let value = $state('');
</script>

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
```
