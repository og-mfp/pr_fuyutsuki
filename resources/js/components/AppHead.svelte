<script lang="ts">
    import type { Snippet } from 'svelte';
    import { page } from '@inertiajs/svelte';

    let {
        title = '',
        children,
    }: {
        title?: string;
        children?: Snippet;
    } = $props();

    const appName = $derived(page.props.name || 'Laravel');
    const branding = $derived(page.props.branding);
    const fullTitle = $derived(title ? `${title} - ${appName}` : appName);
</script>

<svelte:head>
    <title>{fullTitle}</title>
    {#if branding?.description}<meta name="description" content={branding.description} />{/if}
    {#if branding?.favicon}<link rel="icon" href={branding.favicon} />{/if}
    {@render children?.()}
</svelte:head>
