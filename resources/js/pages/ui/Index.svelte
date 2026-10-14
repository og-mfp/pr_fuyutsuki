<script lang="ts">
    import { Link } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import { buttonVariants } from '@/components/ui/button';
    import { cn } from '@/lib/utils';

    let { components }: { components: string[] } = $props();

    const title = (name: string) => name.split('-').map((word) => word === 'otp' ? 'OTP' : word[0].toUpperCase() + word.slice(1)).join(' ');
</script>

<AppHead title="UI components" />

<main class="flex flex-col gap-6 p-4 md:p-6">
    <div>
        <h1 class="text-2xl font-semibold">UI components</h1>
        <p class="text-muted-foreground mt-1 text-sm">Browse the {components.length} component types available in this project.</p>
    </div>

    <nav aria-label="UI components" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {#each components as component}
            <Link href={`/ui/${component}`} class={cn(buttonVariants({ variant: 'outline' }), 'h-auto justify-start p-4')}>
                {title(component)}
            </Link>
        {/each}
    </nav>
</main>
