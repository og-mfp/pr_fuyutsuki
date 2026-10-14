<script lang="ts">
    import type { Component } from 'svelte';

    let { type }: { type: string } = $props();

    const modules = import.meta.glob<{ default: Component }>('./previews/*.svelte');
    let Preview = $state<Component | null>();

    $effect(() => {
        const path = `./previews/${type}.svelte`;
        let active = true;
        Preview = undefined;
        if (path in modules) {
            Preview = null;
            void modules[path]().then((module) => {
                if (active) Preview = module.default;
            });
        }
        return () => { active = false; };
    });
</script>

{#if Preview}
    <Preview />
{:else if Preview === null}
    <p class="text-muted-foreground text-sm">Loading preview…</p>
{:else}
    <p class="text-muted-foreground text-sm">No preview available.</p>
{/if}
