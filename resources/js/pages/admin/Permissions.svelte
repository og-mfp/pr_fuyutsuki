<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "Permissions", href: "/admin/permissions" }] };
</script>

<script lang="ts">
    import { Link, page } from "@inertiajs/svelte";
    import {
        columnFilteringFeature,
        columnVisibilityFeature,
        createFilteredRowModel,
        createPaginatedRowModel,
        createSortedRowModel,
        createTable,
        rowPaginationFeature,
        rowSortingFeature,
        tableFeatures,
        type ColumnDef,
    } from "@tanstack/svelte-table";
    import AppHead from "@/components/AppHead.svelte";
    import DataTable from "@/components/shared/DataTable.svelte";
    import PageHeader from "@/components/shared/PageHeader.svelte";
    import StatusBadge from "@/components/shared/StatusBadge.svelte";
    import { can } from "@/lib/can";
    import { index as groupsRoute } from "@/routes/admin/groups";
    import { Spinner } from "@/components/ui/spinner";

    type Permission = {
        id: number;
        slug: string;
        name: string;
        description: string | null;
        groups: { id: number; name: string }[];
    };
    let {
        catalog,
        permissions,
        stale,
    }: {
        catalog: Record<string, string[]>;
        permissions?: Permission[];
        stale?: string[];
    } = $props();
    const rows = $derived([
        ...Object.entries(catalog).flatMap(([domain, slugs]) =>
            slugs.map((slug) => ({
                domain,
                slug,
                permission: permissions?.find((entry) => entry.slug === slug),
                stale: false,
            })),
        ),
        ...(stale ?? []).map((slug) => ({
            domain: slug.split(".")[0],
            slug,
                permission: permissions?.find((entry) => entry.slug === slug),
            stale: true,
        })),
    ]);
    type CatalogRow = (typeof rows)[number];
    const features = tableFeatures({
        columnFilteringFeature,
        filteredRowModel: createFilteredRowModel(),
        columnVisibilityFeature,
        rowSortingFeature,
        sortedRowModel: createSortedRowModel(),
        rowPaginationFeature,
        paginatedRowModel: createPaginatedRowModel(),
    });
    const columns: ColumnDef<typeof features, CatalogRow>[] = [
        { accessorKey: "domain", header: "Domain" },
        {
            accessorKey: "slug",
            header: "Capability",
            filterFn: (row, _id, value: string) =>
                `${row.original.domain} ${row.original.slug} ${row.original.permission?.name ?? ""} ${row.original.permission?.description ?? ""}`
                    .toLowerCase()
                    .includes(value.toLowerCase()),
        },
        {
            id: "description",
            accessorFn: (row) =>
                row.permission?.description ?? row.permission?.name ?? "—",
            header: "Description",
        },
        {
            id: "groups",
            accessorFn: (row) =>
                row.permission?.groups.map((group) => group.name).join(", ") ||
                "None",
            header: "Assigned groups",
        },
        {
            id: "status",
            accessorFn: (row) =>
                row.stale
                    ? "Inactive"
                    : row.permission
                      ? "Registered"
                      : "Not synchronized",
            header: "Status",
        },
    ];
    const table = createTable({
        features,
        columns,
        get data() {
            return rows;
        },
        getRowId: (row) => row.slug,
        initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
    });
</script>

<AppHead title="Permissions" />
<div class="space-y-6 p-4">
    <PageHeader
        title="Permission catalog"
        description="Permissions define what group members can do. Assign capabilities through group management; restricted capabilities can only be changed by an administrator who holds them."
    >
        {#snippet actions()}
            {#if can(page.props.auth.user.permissions, "groups.view") && can(page.props.auth.user.permissions, "permissions.assign")}
                <Link href={groupsRoute()} class="text-sm underline"
                    >Assign permissions to groups</Link
                >
            {/if}
        {/snippet}
    </PageHeader>
    {#if permissions && stale}
    <DataTable
        {table}
        emptyMessage="No permissions found."
        filterColumn="slug"
        filterLabel="Search permissions"
        filterPlaceholder="Domain or capability"
        cellClass={(id) => (id === "domain" ? "capitalize" : "")}
    >
        {#snippet cell(cell)}{#if cell.column.id === "slug"}<code
                    >{cell.getValue()}</code
                >{:else if cell.column.id === "status"}<StatusBadge
                    status={cell.row.original.stale
                        ? "inactive"
                        : cell.row.original.permission
                          ? "active"
                          : "pending"}
                    label={String(cell.getValue())}
                />{:else}{cell.getValue()}{/if}{/snippet}
    </DataTable>
    {:else}
    <div class="flex min-h-56 items-center justify-center">
        <Spinner aria-label="Loading permissions" class="size-7" />
    </div>
    {/if}
</div>
