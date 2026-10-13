<script lang="ts">
    import { Link } from '@inertiajs/svelte';
    import type { Component } from 'svelte';
    import AppHead from '@/components/AppHead.svelte';
    import { Badge } from '@/components/ui/badge';
    import Preview from './Preview.svelte';

    let { components, component }: { components: string[]; component: string } = $props();
    const modules = import.meta.glob<Record<string, Component>>('../../components/ui/*/index.ts');
    const title = (name: string) => name.split('-').map((word) => word === 'otp' ? 'OTP' : word[0].toUpperCase() + word.slice(1)).join(' ');

    let exports = $state<string[]>([]);
    let ui = $state<Record<string, Component> | null>(null);

    $effect(() => {
        const load = modules[`../../components/ui/${component}/index.ts`];
        let active = true;
        exports = [];
        ui = null;
        if (load) void load().then((module) => {
            if (!active) return;
            exports = Object.keys(module).filter((name) => name !== 'Root' && name !== 'Props');
            ui = module;
        });
        return () => { active = false; };
    });
</script>

<AppHead title={`${title(component)} · UI components`} />

<main class="space-y-6 p-4 md:p-6">
    <nav aria-label="Breadcrumb" class="text-muted-foreground flex items-center gap-2 text-sm">
        <Link href="/ui" class="hover:text-foreground underline-offset-4 hover:underline">UI components</Link>
        <span aria-hidden="true">/</span>
        <span class="text-foreground">{title(component)}</span>
    </nav>

    <div>
        <h1 class="text-2xl font-semibold">{title(component)}</h1>
        <p class="text-muted-foreground mt-1 text-sm">From <code>resources/js/components/ui/{component}</code></p>
    </div>

    {#if ui}
        <section aria-label="{title(component)} preview" class="rounded-xl border p-6">
            <Preview type={component} {ui} />
        </section>
    {:else}
        <p class="text-muted-foreground text-sm">Loading preview…</p>
    {/if}

    <section class="space-y-3">
        <h2 class="text-lg font-medium">Available exports</h2>
        <div class="flex flex-wrap gap-2">
            {#each exports as name}
                <Badge variant="secondary">{name}</Badge>
            {/each}
        </div>
    </section>

    <nav aria-label="Other UI components" class="space-y-3 border-t pt-6">
        <h2 class="text-lg font-medium">Other components</h2>
        <div class="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {#each components.filter((name) => name !== component) as name}
                <Link href={`/ui/${name}`} class="text-muted-foreground hover:text-foreground underline-offset-4 hover:underline">{title(name)}</Link>
            {/each}
        </div>
    </nav>
</main>
