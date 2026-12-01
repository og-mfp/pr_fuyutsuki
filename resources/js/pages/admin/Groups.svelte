<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "Groups", href: "/admin/groups" }] };
</script>

<script lang="ts">
    import { Form, Link, page, router } from "@inertiajs/svelte";
    import {
        columnVisibilityFeature,
        createSortedRowModel,
        createTable,
        rowSortingFeature,
        tableFeatures,
        type ColumnDef,
    } from "@tanstack/svelte-table";
    import AppHead from "@/components/AppHead.svelte";
    import InputError from "@/components/InputError.svelte";
    import { Button, buttonVariants } from "@/components/ui/button";
    import DataTable from "@/components/shared/DataTable.svelte";
    import PageHeader from "@/components/shared/PageHeader.svelte";
    import FormField from "@/components/shared/FormField.svelte";
    import {
        Dialog,
        DialogContent,
        DialogDescription,
        DialogTitle,
        DialogTrigger,
    } from "@/components/ui/dialog";
    import { can } from "@/lib/can";
    import { Spinner } from "@/components/ui/spinner";
    import {
        index,
        store,
        update,
        destroy,
    } from "@/routes/admin/groups";
    import DialogFooter from "@/components/ui/dialog/dialog-footer.svelte";

    type Group = {
        id: number;
        name: string;
        slug: string;
        description: string | null;
        permissions: string[];
        users_count?: number;
    };
    let {
        groups, filters,
    }: { groups?: { data: Group[]; current_page: number; last_page: number; per_page: number; total: number }; filters: { search: string; sort: string; direction: "asc" | "desc"; per_page: number } } = $props();
    function visit(changes: Record<string, string | number>) {
        router.get(index.url(), { ...filters, page: 1, ...changes }, { replace: true, preserveState: true, preserveScroll: true });
    }
    const abilities = $derived(page.props.auth.user.permissions);
    let createOpen = $state(false);
    const features = tableFeatures({
        columnVisibilityFeature,
        rowSortingFeature,
        sortedRowModel: createSortedRowModel(),
    });
    const columns: ColumnDef<typeof features, Group>[] = [
        {
            accessorKey: "name",
            header: "Name",
        },
        { accessorKey: "slug", header: "Slug" },
        { accessorKey: "description", header: "Description" },
        {
            id: "users",
            accessorFn: (group) =>
                group.users_count === undefined ? "Restricted" : String(group.users_count),
            header: "Users",
        },
        {
            id: "permissions",
            accessorFn: (group) =>
                group.permissions.join(", ") || "None",
            header: "Permissions",
        },
        {
            id: "actions",
            header: "Actions",
            enableSorting: false,
            enableHiding: false,
        },
    ];
    const table = createTable({
        features,
        columns,
        get data() {
            return groups?.data ?? [];
        },
        getRowId: (group) => String(group.id),
    });
</script>

<AppHead title="Groups" />
<div class="space-y-6 p-4">
    <PageHeader title="Groups">
        {#snippet actions()}
            {#if can(abilities, "groups.create")}
                <Dialog bind:open={createOpen}>
                    <DialogTrigger>
                        {#snippet child({ props })}<Button {...props}>Create group</Button>{/snippet}
                    </DialogTrigger>
                    <DialogContent class="sm:max-w-md">
                        <DialogTitle>Create group</DialogTitle>
                        <Form {...store.form()} resetOnSuccess onSuccess={() => (createOpen = false)} class="grid gap-5">
                            {#snippet children({ errors, processing })}
                                <FormField
                                    id="new-name"
                                    name="name"
                                    label="Name"
                                    required
                                    error={errors.name}
                                />
                                <FormField
                                    id="new-slug"
                                    name="slug"
                                    label="Slug"
                                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                                    required
                                    error={errors.slug}
                                />
                                <FormField
                                    id="new-description"
                                    name="description"
                                    label="Description"
                                    error={errors.description}
                                />
                                <DialogFooter>
                                    <Button type="submit" disabled={processing}>Create</Button>
                                </DialogFooter>
                            {/snippet}
                        </Form>
                        </DialogContent>
                </Dialog>
            {/if}
        {/snippet}
    </PageHeader>

    {#if groups}
    <DataTable
        {table}
        server={{ currentPage: groups.current_page, lastPage: groups.last_page, perPage: groups.per_page, total: groups.total, search: filters.search, sort: filters.sort, direction: filters.direction, sortableColumns: ["name", "slug", "description"], onSearch: (search) => visit({ search }), onPageChange: (page) => visit({ page }), onPerPageChange: (per_page) => visit({ per_page }), onSort: (sort) => visit({ sort, direction: filters.sort === sort && filters.direction === "asc" ? "desc" : "asc" }) }}
        emptyMessage="No groups found."
        filterColumn="name"
        filterLabel="Search groups"
        filterPlaceholder="Name, slug, or description"
        headClass={(id) => (id === "actions" ? "text-right" : "")}
        cellClass={(id) =>
            id === "name"
                ? "font-medium"
                : id === "description"
                  ? "max-w-64 truncate"
                  : ["users", "permissions"].includes(id)
                    ? "max-w-48 truncate"
                    : ""}
        cellTitle={(cell) =>
            ["description", "users", "permissions"].includes(cell.column.id)
                ? String(cell.getValue() ?? "")
                : undefined}
    >
        {#snippet cell(cell)}
            {@const group = cell.row.original}
            {#if cell.column.id === "actions"}<div
                    class="flex flex-wrap justify-end gap-2"
                >
                    <Link href={`/admin/groups/${group.id}`} class={buttonVariants({ variant: "outline", size: "sm" })}>Details</Link>
                    {#if group.slug !== "owner" && can(abilities, "groups.update")}
                        <Dialog>
                            <DialogTrigger
                                >{#snippet child({ props })}<Button
                                        {...props}
                                        variant="outline"
                                        size="sm">Edit</Button
                                    >{/snippet}</DialogTrigger
                            >
                            <DialogContent class="sm:max-w-md">
                                <DialogTitle>Edit {group.name}</DialogTitle>
                                <Form
                                    {...update.form(group.id)}
                                    class="grid gap-5"
                                >
                                    {#snippet children({ errors, processing })}
                                        <FormField
                                            id="name-{group.id}"
                                            name="name"
                                            label="Name"
                                            value={group.name}
                                            required
                                            error={errors.name}
                                        />
                                        <FormField
                                            id="slug-{group.id}"
                                            name="slug"
                                            label="Slug"
                                            value={group.slug}
                                            readonly={group.slug === "std-usr"}
                                            required
                                            error={errors.slug}
                                        />
                                        <FormField
                                            id="description-{group.id}"
                                            name="description"
                                            label="Description"
                                            value={group.description ?? ""}
                                            error={errors.description}
                                        />
                                        <DialogFooter>
                                            <Button type="submit" disabled={processing}>Save</Button>
                                        </DialogFooter>
                                    {/snippet}
                                </Form>
                            </DialogContent>
                        </Dialog>
                    {/if}
                    {#if can(abilities, "groups.delete") && !["owner", "std-usr"].includes(group.slug)}
                        <Dialog>
                            <DialogTrigger
                                >{#snippet child({ props })}<Button
                                        {...props}
                                        variant="destructive"
                                        size="sm">Delete</Button
                                    >{/snippet}</DialogTrigger
                            >
                            <DialogContent>
                                <DialogTitle>Delete {group.name}?</DialogTitle>
                                <DialogDescription
                                    >Users assigned to this group will lose its
                                    permissions.</DialogDescription
                                >
                                <Form {...destroy.form(group.id)}
                                    >{#snippet children({
                                        errors,
                                        processing,
                                    })}<InputError
                                            message={errors.groups}
                                        /><Button
                                            type="submit"
                                            variant="destructive"
                                            disabled={processing}
                                            >Delete group</Button
                                        >{/snippet}</Form
                                >
                            </DialogContent>
                        </Dialog>
                    {/if}
                </div>
            {:else if cell.column.id === "slug"}<code>{group.slug}</code>
            {:else}{cell.getValue() ?? "—"}{/if}
        {/snippet}
    </DataTable>
    {:else}
        <div class="flex min-h-56 items-center justify-center">
            <Spinner aria-label="Loading groups" class="size-7" />
        </div>
    {/if}
</div>
