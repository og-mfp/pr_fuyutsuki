<script lang="ts">
    import { page } from '@inertiajs/svelte';
    import AppLogoIcon from '@/components/AppLogoIcon.svelte';
    import Box from '@lucide/svelte/icons/box';

    let { boxFallback = false }: { boxFallback?: boolean } = $props();
    let failedLogo = $state<string | null>(null);

    const name = $derived(page.props.name);
    const logo = $derived(page.props.branding?.logo);
</script>

<div
    class="flex aspect-square size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground"
>
    {#if boxFallback && (!logo || failedLogo === logo)}
        <Box class="size-7!" aria-hidden="true" />
    {:else if logo}
        <img src={logo} alt="" class="size-6 object-contain" onerror={() => { failedLogo = logo; }} />
    {:else}
        <AppLogoIcon class="size-7! fill-current text-white dark:text-black" />
    {/if}
</div>
<div class="ml-1 grid min-w-0 flex-1 text-left text-sm">
    <span class="leading-tight font-semibold wrap-anywhere">{name}</span>
</div>
