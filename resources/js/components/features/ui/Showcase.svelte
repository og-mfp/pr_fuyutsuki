<script lang="ts">
    import { Link } from '@inertiajs/svelte';
    import type { Snippet } from 'svelte';
    import AppHead from '@/components/AppHead.svelte';
    import AppearanceTabs from '@/components/AppearanceTabs.svelte';
    import { Button } from '@/components/ui/button';
    import * as Card from '@/components/ui/card';
    import * as ScrollArea from '@/components/ui/scroll-area';
    import type { CatalogEntry } from '@/lib/ui-catalog';

    let {
        component,
        usage,
        accessibility,
        children,
    }: {
        component: CatalogEntry;
        usage: string;
        accessibility: string;
        children: Snippet;
    } = $props();
    let copyStatus = $state('');
</script>

<AppHead title={`${component.name} · UI catalog`} />
<div class="flex min-w-0 flex-col gap-6 p-4 md:p-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/ui" class="text-sm underline underline-offset-4">
            Back to catalog
        </Link>
        <AppearanceTabs />
    </div>
    <header class="flex flex-col gap-2">
        <p class="text-sm text-muted-foreground">{component.category}</p>
        <h1 class="text-2xl font-semibold">{component.name}</h1>
        <p class="text-muted-foreground">{component.description}</p>
        {#if component.slug !== 'icon-library'}
            <a
                href={`https://shadcn-svelte.com/docs/components/${component.slug}`}
                class="text-sm underline underline-offset-4"
            >
                Official {component.name} documentation
            </a>
        {/if}
    </header>
    <Card.Root>
        <Card.Header>
            <Card.Title>Examples and states</Card.Title>
            <Card.Description>{accessibility}</Card.Description>
        </Card.Header>
        <Card.Content class="min-w-0">
            {@render children()}
        </Card.Content>
    </Card.Root>
    <section aria-label="Usage example" class="flex min-w-0 flex-col gap-3">
        <div class="flex items-center justify-between gap-3">
            <h2 class="text-lg font-medium">Usage</h2>
            <Button
                type="button"
                variant="outline"
                size="sm"
                onclick={async () => {
                    try {
                        await navigator.clipboard.writeText(usage);
                        copyStatus = 'Copied example';
                    } catch {
                        copyStatus = 'Could not copy example';
                    }
                }}
            >Copy example</Button>
        </div>
        {#if copyStatus}<p role="status" class="sr-only">{copyStatus}</p>{/if}
        <ScrollArea.Root orientation="both" class="h-[32rem] max-w-full rounded-lg border bg-muted p-4 text-sm">
            <!-- svelte-ignore a11y_no_noninteractive_tabindex (Scrollable source must be keyboard reachable.) -->
            <pre role="region" aria-label="Scrollable source example" tabindex="0"><code>{usage}</code></pre>
        </ScrollArea.Root>
    </section>
</div>
