<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Typography", href: "/admin/ui/typography" }] };
</script>

<script lang="ts">
    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
<\x2fscript>

<article class="flex max-w-prose flex-col gap-4">
    <h2 class="text-3xl font-semibold tracking-tight">Readable content</h2>
    <p class="leading-7">
        Use semantic headings, paragraphs and lists. Typography is a documented
        composition, not an installed primitive.
    </p>
    <blockquote class="border-l-2 pl-6 italic">
        Content remains readable in both themes.
    </blockquote>
    <ul class="list-disc pl-6">
        <li>Clear headings</li>
        <li>Useful descriptions</li>
    </ul>
    <p class="text-sm text-muted-foreground">
        Supporting text and <code class="rounded bg-muted px-1">
            inline code
        </code>
        .
    </p>
</article>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <article class="flex max-w-prose flex-col gap-4">
        <h2 class="text-3xl font-semibold tracking-tight">Readable content</h2>
        <p class="leading-7">
            Use semantic headings, paragraphs and lists. Typography is a
            documented composition, not an installed primitive.
        </p>
        <blockquote class="border-l-2 pl-6 italic">
            Content remains readable in both themes.
        </blockquote>
        <ul class="list-disc pl-6">
            <li>Clear headings</li>
            <li>Useful descriptions</li>
        </ul>
        <p class="text-sm text-muted-foreground">
            Supporting text and <code class="rounded bg-muted px-1">
                inline code
            </code>
            .
        </p>
    </article>
</Showcase>
