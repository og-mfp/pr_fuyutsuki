# Data Table

The shared `DataTable` renders a TanStack table with the installed [Table](table.md) components. Each page defines its own columns, controls, and cell content.

For a static table, use the semantic table parts:

```svelte
<script lang="ts">
    import * as Table from '@/components/ui/table';

    let rows = $state([{ id: 1, name: 'Ada' }, { id: 2, name: 'Lin' }]);
</script>

<Table.Table>
    <Table.TableCaption>Team members</Table.TableCaption>
    <Table.TableHeader>
        <Table.TableRow><Table.TableHead>Name</Table.TableHead></Table.TableRow>
    </Table.TableHeader>
    <Table.TableBody>
        {#each rows as row (row.id)}
            <Table.TableRow><Table.TableCell>{row.name}</Table.TableCell></Table.TableRow>
        {/each}
    </Table.TableBody>
</Table.Table>
```

For a data table, import `DataTable` from `@/components/ui/data-table`, create a TanStack table, and provide `header` and `cell` snippets. The renderer uses TanStack's visible cells, so column visibility works when enabled on the table. Keep filtering, sorting, selection, and pagination in the owning page's `tableFeatures` setup. The admin pages show working examples. [Official Data Table guide](https://www.shadcn-svelte.com/docs/components/data-table).
