<script lang="ts">
    import { Link } from '@inertiajs/svelte';
    import type { Component } from 'svelte';
    import AppHead from '@/components/AppHead.svelte';
    import { Badge } from '@/components/ui/badge';
    import * as Breadcrumb from '@/components/ui/breadcrumb';
    import * as Card from '@/components/ui/card';
    import { Separator } from '@/components/ui/separator';
    import { Skeleton } from '@/components/ui/skeleton';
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

<main class="flex flex-col gap-6 p-4 md:p-6">
    <Breadcrumb.Root>
        <Breadcrumb.List>
            <Breadcrumb.Item>
                <Breadcrumb.Link>
                    {#snippet child({ props })}
                        <Link href="/ui" class={props.class}>UI components</Link>
                    {/snippet}
                </Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator />
            <Breadcrumb.Item><Breadcrumb.Page>{title(component)}</Breadcrumb.Page></Breadcrumb.Item>
        </Breadcrumb.List>
    </Breadcrumb.Root>

    <div>
        <h1 class="text-2xl font-semibold">{title(component)}</h1>
        <p class="text-muted-foreground mt-1 text-sm">From <code>resources/js/components/ui/{component}</code></p>
    </div>

    {#if ui}
        <Card.Root aria-labelledby="component-examples">
            <Card.Header>
                <Card.Title id="component-examples">Variants and states</Card.Title>
                <Card.Description>Common forms of this component, shown together for comparison.</Card.Description>
            </Card.Header>
            <Card.Content>
                <Preview type={component} />
            </Card.Content>
        </Card.Root>
    {:else}
        <Card.Root aria-label="Loading component preview">
            <Card.Header><Skeleton class="h-5 w-40" /><Skeleton class="h-4 w-72 max-w-full" /></Card.Header>
            <Card.Content><Skeleton class="h-32 w-full" /></Card.Content>
        </Card.Root>
    {/if}

    <section class="flex flex-col gap-3">
        <h2 class="text-lg font-medium">Available exports</h2>
        <div class="flex flex-wrap gap-2">
            {#each exports as name}
                <Badge variant="secondary">{name}</Badge>
            {/each}
        </div>
    </section>

    <Separator />

    <nav aria-label="Other UI components" class="flex flex-col gap-3">
        <h2 class="text-lg font-medium">Other components</h2>
        <div class="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {#each components.filter((name) => name !== component) as name}
                <Link href={`/ui/${name}`} class="text-muted-foreground hover:text-foreground underline-offset-4 hover:underline">{title(name)}</Link>
            {/each}
        </div>
    </nav>
</main>
