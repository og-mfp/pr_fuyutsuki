<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Table", href: "/admin/ui/table" }] };
</script>

<script lang="ts">
    import * as Table from '@/components/ui/table';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Table from '@/components/ui/table';
<\x2fscript>

<Table.Root>
    <Table.Header>
        <Table.Row>
            <Table.Head>Name</Table.Head><Table.Head>Status</Table.Head>
        </Table.Row>
    </Table.Header><Table.Body>
        <Table.Row>
            <Table.Cell>Alpha</Table.Cell><Table.Cell>Active</Table.Cell>
        </Table.Row><Table.Row>
            <Table.Cell>Beta</Table.Cell><Table.Cell>Pending</Table.Cell>
        </Table.Row><Table.Row>
            <Table.Cell>Gamma</Table.Cell><Table.Cell>Archived</Table.Cell>
        </Table.Row>
    </Table.Body>
</Table.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <Table.Root>
        <Table.Header>
            <Table.Row>
                <Table.Head>Name</Table.Head><Table.Head>Status</Table.Head>
            </Table.Row>
        </Table.Header><Table.Body>
            <Table.Row>
                <Table.Cell>Alpha</Table.Cell><Table.Cell>Active</Table.Cell>
            </Table.Row><Table.Row>
                <Table.Cell>Beta</Table.Cell><Table.Cell>Pending</Table.Cell>
            </Table.Row><Table.Row>
                <Table.Cell>Gamma</Table.Cell><Table.Cell>Archived</Table.Cell>
            </Table.Row>
        </Table.Body>
    </Table.Root>
</Showcase>
