<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }] };
</script>

<script lang="ts">
    import { Link } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import AppearanceTabs from '@/components/AppearanceTabs.svelte';
    import * as Card from '@/components/ui/card';
    import * as Field from '@/components/ui/field';
    import { Input } from '@/components/ui/input';
    import { Button } from '@/components/ui/button';
    import type { CatalogEntry } from '@/lib/ui-catalog';

    let { components }: { components: CatalogEntry[] } = $props();
    let search = $state('');
    const categories = $derived([
        ...new Set(components.map((item) => item.category)),
    ]);
    const matches = $derived(
        components.filter((item) =>
            `${item.name} ${item.description} ${item.category}`
                .toLowerCase()
                .includes(search.trim().toLowerCase()),
        ),
    );
</script>

<AppHead title="UI component catalog" />
<div class="flex flex-col gap-6 p-4 md:p-6">
    <header class="flex flex-wrap items-start justify-between gap-4">
        <div class="flex flex-col gap-2">
            <h1 class="text-2xl font-semibold">UI component catalog</h1>
            <p class="text-muted-foreground">
                Interactive examples using the application's official
                shadcn-svelte foundation.
            </p>
        </div>
        <AppearanceTabs />
    </header>
    <Field.Field class="max-w-lg">
        <Field.Label for="component-search">Search components</Field.Label>
        <Input
            id="component-search"
            type="search"
            bind:value={search}
            placeholder="Search by name, category or description"
        />
        <Field.Description role="status">
            {matches.length} of {components.length} components
        </Field.Description>
    </Field.Field>
    <!-- // REMOVE BEFORE PRODUCTION // Begin catalog error simulation controls. -->
    {#if import.meta.env.DEV}
        <section aria-labelledby="error-preview-title" class="space-y-3">
            <div>
                <h2 id="error-preview-title" class="text-lg font-medium">Error page previews</h2>
                <p class="text-sm text-muted-foreground">Each button opens the error page for its selected HTTP status.</p>
            </div>
            <div class="flex flex-wrap gap-2">
                {#each [400, 401, 403, 404, 419, 429, 500, 502, 503, 504] as status}
                    <Button href={`/admin/ui/error-preview/${status}`} variant="outline">{status}</Button>
                {/each}
            </div>
            <p class="text-sm text-muted-foreground">Each preview records a redacted diagnostic event in <code>storage/logs/laravel.log</code> and Admin → Maintenance (requires system settings access).</p>
        </section>
    {/if}
    <!-- // REMOVE BEFORE PRODUCTION // End catalog error simulation controls. -->
    {#each categories as category}
        {@const items = matches.filter((item) => item.category === category)}
        {#if items.length}
            <section aria-label={category} class="flex flex-col gap-3">
                <h2 class="text-lg font-medium">{category}</h2>
                <nav
                    aria-label={`${category} components`}
                    class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
                >
                    {#each items as item (item.slug)}
                        <Link
                            href={`/admin/ui/${item.slug}`}
                            class="rounded-xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
                        >
                            <Card.Root class="h-full">
                                <Card.Header>
                                    <Card.Title>{item.name}</Card.Title>
                                    <Card.Description>
                                        {item.description}
                                    </Card.Description>
                                </Card.Header>
                            </Card.Root>
                        </Link>
                    {/each}
                </nav>
            </section>
        {/if}
    {/each}
    {#if matches.length === 0}<p role="status">
            No components match your search.
        </p>{/if}
</div>
