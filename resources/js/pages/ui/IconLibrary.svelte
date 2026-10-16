<script lang="ts">
    import AppHead from '@/components/AppHead.svelte';
    import { Input } from '@/components/ui/input';
    import type { Component } from 'svelte';
    import { icons as IconSet } from '@lucide/svelte';

    const icons = Object.entries(IconSet).map(([exportName, component]) => [
        exportName.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(),
        component as Component,
    ] as const);
    let search = $state('');
    const filteredIcons = $derived(icons.filter(([name]) => name.includes(search.trim().toLowerCase())));
</script>

<AppHead title="Icon library" />
<main class="flex flex-col gap-6 p-4 md:p-6">
    <header class="flex flex-col gap-2">
        <h1 class="text-2xl font-semibold">Icon library</h1>
        <p class="text-muted-foreground">Lucide icon library used by shadcn-svelte. Import icons from <code>@lucide/svelte/icons/&#123;name&#125;</code>.</p>
    </header>
    <Input aria-label="Search icons" type="search" bind:value={search} placeholder="Search icons" class="max-w-sm" />
    <section aria-label="Icons" class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {#each filteredIcons as [name, Icon] (name)}
            <div class="flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border p-3 text-center">
                <Icon aria-hidden="true" class="size-5" />
                <code class="text-xs">{name}</code>
            </div>
        {/each}
        {#if filteredIcons.length === 0}<p role="status" class="col-span-full text-muted-foreground">No icons found.</p>{/if}
    </section>
</main>
