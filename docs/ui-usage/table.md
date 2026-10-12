# Table

Use these components for a styled semantic HTML table. Import from `@/components/ui/table`.

```svelte
<script lang="ts">
    import * as Table from '@/components/ui/table';
</script>

<Table.Table>
    <Table.TableCaption>Current members</Table.TableCaption>
    <Table.TableHeader>
        <Table.TableRow><Table.TableHead>Name</Table.TableHead></Table.TableRow>
    </Table.TableHeader>
    <Table.TableBody>
        <Table.TableRow><Table.TableCell>Ada</Table.TableCell></Table.TableRow>
    </Table.TableBody>
</Table.Table>
```

- `TableFooter` is available for totals. The `Table` root wraps the native table in a horizontally scrollable container.
- These components provide markup and styling; sorting, filtering, and pagination belong to the page. See `resources/js/pages/admin/Users.svelte` for a real table.
- Exports: `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`, `TableFooter`, plus short part aliases.
