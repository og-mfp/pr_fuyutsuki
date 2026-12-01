<script lang="ts">
    import { page } from '@inertiajs/svelte';
    import { getInitials } from '@/lib/initials';

    let { class: className = '', ...rest }: { class?: string; [key: string]: unknown } = $props();
    const initials = $derived(getInitials(page.props.name) || 'F');
</script>

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" class={className} {...rest} aria-hidden="true">
    {#if page.props.branding?.logo}
        <image href={page.props.branding.logo} width="40" height="40" preserveAspectRatio="xMidYMid meet" />
    {:else}
        <text x="20" y="20" text-anchor="middle" dominant-baseline="central" fill="currentColor" font-family="inherit" font-weight="700" font-size={initials.length > 1 ? 20 : 36}>{initials}</text>
    {/if}
</svg>
