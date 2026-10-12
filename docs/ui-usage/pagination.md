# Pagination

Navigate pages of a result set. Import from `@/components/ui/pagination`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/pagination';
    let page = $state(1);
</script>

<UI.Root count={100} perPage={10} bind:page>
    <UI.Content>
        <UI.Item><UI.Previous /></UI.Item>
        <UI.Item><UI.Next /></UI.Item>
    </UI.Content>
</UI.Root>
```

`count` is the total item count and `perPage` is the page size. Use the `children` snippet from the root for numbered `PaginationLink` elements; its `page` and `isActive` props are required.

Named exports: `Pagination`, `PaginationContent`, `PaginationItem`, `PaginationLink`, `PaginationPrevButton`, `PaginationNextButton`, `PaginationEllipsis`, `PaginationPrevious`, `PaginationNext`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/pagination/index.ts).

[Official Pagination guide](https://www.shadcn-svelte.com/docs/components/pagination).
