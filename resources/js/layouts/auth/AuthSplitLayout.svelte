<script lang="ts">
    import { Link, page, router } from '@inertiajs/svelte';
    import { onMount, type Snippet } from 'svelte';
    import { prefersReducedMotion } from 'svelte/motion';
    import { fly } from 'svelte/transition';
    import ImageIcon from '@lucide/svelte/icons/image';
    import AppLogo from '@/components/AppLogo.svelte';
    import { home } from '@/routes';

    let {
        title = '',
        description = '',
        children,
    }: {
        title?: string;
        description?: string;
        children?: Snippet;
    } = $props();

    const branding = $derived(page.props.branding);
    let direction = $state(1);
    let currentComponent = page.component;
    let visited = [currentComponent];
    let position = 0;
    let historyNavigation = false;

    onMount(() => {
        const onPopstate = () => { historyNavigation = true; };
        window.addEventListener('popstate', onPopstate);
        const removeNavigateListener = router.on('navigate', () => { historyNavigation = false; });
        return () => {
            window.removeEventListener('popstate', onPopstate);
            removeNavigateListener();
        };
    });

    $effect.pre(() => {
        const nextComponent = page.component;
        if (nextComponent === currentComponent) return;

        const previousIndex = visited.lastIndexOf(nextComponent, position - 1);
        const forwardIndex = visited.indexOf(nextComponent, position + 1);
        if (historyNavigation && previousIndex !== -1) {
            direction = -1;
            position = previousIndex;
        } else if (historyNavigation && forwardIndex !== -1) {
            direction = 1;
            position = forwardIndex;
        } else if (previousIndex !== -1) {
            direction = -1;
            position = previousIndex;
        } else {
            direction = nextComponent === 'auth/Login' || historyNavigation ? -1 : 1;
            visited = [...visited.slice(0, position + 1), nextComponent];
            position = visited.length - 1;
        }
        currentComponent = nextComponent;
    });
</script>

<div data-auth-layout class="grid min-h-svh lg:grid-cols-2">
    <div class="flex flex-col p-6 md:p-10">
        <Link href={home()} class="flex items-center gap-2 self-center font-medium lg:self-start" aria-label={page.props.name}>
            <AppLogo />
        </Link>

        <main class="flex flex-1 items-center justify-center py-10">
            <div class="grid w-full max-w-xs">
                {#key page.component}
                    <div
                        class="col-start-1 row-start-1"
                        in:fly={{ x: prefersReducedMotion.current ? 0 : -direction * 16, duration: prefersReducedMotion.current ? 0 : 180 }}
                        out:fly={{ x: prefersReducedMotion.current ? 0 : direction * 16, duration: prefersReducedMotion.current ? 0 : 140 }}
                    >
                        {#if title || description}
                            <div class="mb-6 flex flex-col items-center gap-1 text-center">
                                {#if title}<h1 class="text-2xl font-bold">{title}</h1>{/if}
                                {#if description}<p class="text-sm text-muted-foreground">{description}</p>{/if}
                            </div>
                        {/if}
                        {@render children?.()}
                    </div>
                {/key}
            </div>
        </main>
    </div>

    <aside
        class="relative m-4 hidden items-center justify-center overflow-hidden rounded-2xl bg-muted lg:flex"
        style:background-color={branding?.login_panel_mode === 'color' ? branding?.login_panel_color : undefined}
        aria-hidden="true"
    >
        {#if branding?.login_panel_mode === 'image' && branding?.login_panel_image}
            <img src={branding.login_panel_image} alt="" class="absolute inset-0 size-full object-cover" />
        {:else if branding?.login_panel_mode === 'abstract'}
            <!-- shortcut: abstract panel is static until an animation is designed. -->
            <div class="relative flex size-44 items-center justify-center rounded-full border border-border/70 bg-background/40 text-muted-foreground/50">
                <div class="absolute inset-x-0 top-1/2 border-t border-border/60"></div>
                <div class="absolute inset-y-0 left-1/2 border-l border-border/60"></div>
                <div class="absolute h-px w-64 rotate-45 bg-border/60"></div>
                <div class="absolute h-px w-64 -rotate-45 bg-border/60"></div>
                <span class="relative flex size-16 items-center justify-center rounded-full border border-border bg-background text-muted-foreground/60">
                    <ImageIcon class="size-6" />
                </span>
            </div>
        {/if}
    </aside>
</div>
