<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Pagination", href: "/admin/ui/pagination" }] };
</script>

<script lang="ts">
    import * as Pagination from '@/components/ui/pagination';
    let page = $state(1);

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Pagination from '@/components/ui/pagination';
    let page = $state(1);
<\x2fscript>

<div class="flex flex-col gap-4">
    <Pagination.Root count={50} perPage={10} bind:page>
        {#snippet children({ pages, currentPage })}<Pagination.Content>
                <Pagination.Item>
                    <Pagination.Previous />
                </Pagination.Item>{#each pages as item (item.key)}{#if item.type === 'ellipsis'}<Pagination.Item
                        >
                            <Pagination.Ellipsis />
                        </Pagination.Item>{:else}<Pagination.Item>
                            <Pagination.Link
                                page={item}
                                isActive={currentPage === item.value}
                            >
                                {item.value}
                            </Pagination.Link>
                        </Pagination.Item>{/if}{/each}<Pagination.Item>
                    <Pagination.Next />
                </Pagination.Item>
            </Pagination.Content>{/snippet}
    </Pagination.Root>
    <p role="status">Page {page} of 5</p>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-col gap-4">
        <Pagination.Root count={50} perPage={10} bind:page>
            {#snippet children({ pages, currentPage })}<Pagination.Content>
                    <Pagination.Item>
                        <Pagination.Previous />
                    </Pagination.Item>{#each pages as item (item.key)}{#if item.type === 'ellipsis'}<Pagination.Item
                            >
                                <Pagination.Ellipsis />
                            </Pagination.Item>{:else}<Pagination.Item>
                                <Pagination.Link
                                    page={item}
                                    isActive={currentPage === item.value}
                                >
                                    {item.value}
                                </Pagination.Link>
                            </Pagination.Item>{/if}{/each}<Pagination.Item>
                        <Pagination.Next />
                    </Pagination.Item>
                </Pagination.Content>{/snippet}
        </Pagination.Root>
        <p role="status">Page {page} of 5</p>
    </div>
</Showcase>
