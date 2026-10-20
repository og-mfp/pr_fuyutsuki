<script lang="ts">
    import { page } from '@inertiajs/svelte';
    import AppLogoIcon from '@/components/AppLogoIcon.svelte';

    const name = $derived(page.props.name);
    const logo = $derived(page.props.branding?.logo);
</script>

<div
    class="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground"
>
    {#if logo}<img src={logo} alt="" class="size-6 object-contain" />{:else}<AppLogoIcon class="size-5 fill-current text-white dark:text-black" />{/if}
</div>
<div class="ml-1 grid flex-1 text-left text-sm">
    <span class="mb-0.5 truncate leading-tight font-semibold">{name}</span>
</div>
