<script lang="ts">
    import { Input } from '@/components/ui/input';
    const iconModules = import.meta.glob<{ default: import('svelte').Component }>(
        '/node_modules/@lucide/svelte/dist/icons/*.js',
    );
    const icons = Object.keys(iconModules).map((path) => [
        path.split('/').at(-1)!.replace(/\.js$/, ''),
        iconModules[path],
    ] as const);
    let search = $state('');
    const filteredIcons = $derived(icons.filter(([name]) => name.includes(search.trim().toLowerCase())));
    const visibleIcons = $derived(filteredIcons.slice(0, 72));
</script>

<div class="flex flex-col gap-6">
    <p class="text-muted-foreground">Lucide icon library used by shadcn-svelte. Import icons from <code>@lucide/svelte/icons/&#123;name&#125;</code>.</p>
    <Input aria-label="Search icons" type="search" bind:value={search} placeholder="Search icons" class="max-w-sm" />
    <p role="status" class="text-sm text-muted-foreground">Showing {visibleIcons.length} of {filteredIcons.length} matching icons. Search to find more.</p>
    <section aria-label="Icons" class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {#each visibleIcons as [name, loadIcon] (name)}
            <div class="flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border p-3 text-center">
                {#await loadIcon() then module}
                    <module.default aria-hidden="true" class="size-5" />
                {/await}
                <code class="text-xs">{name}</code>
            </div>
        {/each}
        {#if filteredIcons.length === 0}<p role="status" class="col-span-full text-muted-foreground">No icons found.</p>{/if}
    </section>
</div>
