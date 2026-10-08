<script lang="ts">
    import { Link, page } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import * as Table from '@/components/ui/table';
    import { can } from '@/lib/can';
    import { index as groupsRoute } from '@/routes/admin/groups';

    type Permission = { id: number; slug: string; name: string; description: string | null; groups: { id: number; name: string }[] };
    let { catalog, permissions, stale }: { catalog: Record<string, string[]>; permissions: Permission[]; stale: string[] } = $props();
    let query = $state('');
    let pageNumber = $state(1);
    const rows = $derived([
        ...Object.entries(catalog).flatMap(([domain, slugs]) => slugs.map((slug) => ({ domain, slug, permission: permissions.find((entry) => entry.slug === slug), stale: false }))),
        ...stale.map((slug) => ({ domain: slug.split('.')[0], slug, permission: permissions.find((entry) => entry.slug === slug), stale: true })),
    ]);
    const filtered = $derived(rows.filter((row) => `${row.domain} ${row.slug} ${row.permission?.name ?? ''} ${row.permission?.description ?? ''}`.toLowerCase().includes(query.toLowerCase())));
    const currentPage = $derived(Math.min(pageNumber, Math.max(1, Math.ceil(filtered.length / 10))));
    const visible = $derived(filtered.slice((currentPage - 1) * 10, currentPage * 10));
</script>

<AppHead title="Permissions" />
<div class="space-y-6 p-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-semibold">Permission catalog</h1>
        {#if can(page.props.auth.user.permissions, 'groups.view') && can(page.props.auth.user.permissions, 'permissions.assign')}
            <Link href={groupsRoute()} class="text-sm underline">Assign permissions to groups</Link>
        {/if}
    </div>
    <p class="text-sm text-muted-foreground">Permissions define what group members can do. Assign capabilities through group management; restricted capabilities can only be changed by an administrator who holds them.</p>
    <div class="max-w-sm space-y-1"><Label for="permission-search">Search permissions</Label><Input id="permission-search" bind:value={query} oninput={() => (pageNumber = 1)} placeholder="Domain or capability" /></div>
    <div class="rounded-lg border">
        <Table.Root>
            <Table.Header><Table.Row>
                <Table.Head>Domain</Table.Head><Table.Head>Capability</Table.Head><Table.Head>Description</Table.Head>
                <Table.Head>Assigned groups</Table.Head><Table.Head>Status</Table.Head>
            </Table.Row></Table.Header>
            <Table.Body>
                {#each visible as row (row.slug)}
                    <Table.Row>
                        <Table.Cell class="capitalize">{row.domain}</Table.Cell>
                        <Table.Cell><code>{row.slug}</code></Table.Cell>
                        <Table.Cell>{row.permission?.description ?? row.permission?.name ?? '—'}</Table.Cell>
                        <Table.Cell>{row.permission?.groups.map((group) => group.name).join(', ') || 'None'}</Table.Cell>
                        <Table.Cell>{row.stale ? 'Inactive' : row.permission ? 'Registered' : 'Not synchronized'}</Table.Cell>
                    </Table.Row>
                {:else}
                    <Table.Row><Table.Cell colspan={5} class="py-8 text-center text-muted-foreground">No permissions found.</Table.Cell></Table.Row>
                {/each}
            </Table.Body>
        </Table.Root>
    </div>
    <div class="flex items-center justify-between text-sm">
        <p>{filtered.length} permission{filtered.length === 1 ? '' : 's'} · Page {currentPage} of {Math.max(1, Math.ceil(filtered.length / 10))}</p>
        <div class="flex gap-2"><Button variant="outline" size="sm" disabled={currentPage === 1} onclick={() => (pageNumber = currentPage - 1)}>Previous</Button><Button variant="outline" size="sm" disabled={currentPage * 10 >= filtered.length} onclick={() => (pageNumber = currentPage + 1)}>Next</Button></div>
    </div>
</div>
