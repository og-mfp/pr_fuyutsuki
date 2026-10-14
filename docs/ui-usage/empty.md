# Empty

Use the Empty component to display an empty state.

Showcase: `/admin/ui/empty`. Source: [ui/components/Empty.svelte](../../resources/js/pages/ui/components/Empty.svelte).

[Official documentation](https://shadcn-svelte.com/docs/components/empty). Check the installed barrel for all exported parts.

```svelte
<script lang="ts">
    import * as Empty from '@/components/ui/empty';
</script>

<Empty.Root>
    <Empty.Header>
        <Empty.Title>Nothing here yet</Empty.Title><Empty.Description>
            Content will appear here when available.
        </Empty.Description>
    </Empty.Header>
</Empty.Root>
```
