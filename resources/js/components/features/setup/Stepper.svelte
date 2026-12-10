<script lang="ts">
    import Check from '@lucide/svelte/icons/check';
    import X from '@lucide/svelte/icons/x';

    let { steps, current }: {
        steps: { label: string; status: 'complete' | 'error' | 'active' | 'upcoming' }[];
        current: number;
    } = $props();
</script>

<nav aria-label="Setup progress">
    <ol class="grid text-sm" style:grid-template-columns="repeat({steps.length}, minmax(0, 1fr))">
        {#each steps as item, index (item.label)}
            <li class="relative flex flex-col items-center gap-2" aria-current={current === index + 1 ? 'step' : undefined}>
                {#if index < steps.length - 1}
                    <span aria-hidden="true" class="absolute top-3.5 right-[-50%] left-1/2 border-t transition-colors duration-300 motion-reduce:transition-none"
                        class:border-dashed={steps.slice(0, index + 1).some((step) => step.status === 'error')}
                        class:border-green-600={item.status === 'complete'}></span>
                {/if}
                <span class="relative z-10 flex size-7 items-center justify-center rounded-full border bg-background font-medium transition-colors duration-300 motion-reduce:transition-none"
                    class:bg-primary={item.status === 'active'}
                    class:text-primary-foreground={item.status === 'active'}
                    class:bg-green-600={item.status === 'complete'}
                    class:border-green-600={item.status === 'complete'}
                    class:bg-destructive={item.status === 'error'}
                    class:border-destructive={item.status === 'error'}
                    class:text-white={item.status === 'complete' || item.status === 'error'}>
                    {#key item.status}
                        {#if item.status === 'complete' || item.status === 'error'}
                            <span class="step-number" aria-hidden="true">{index + 1}</span>
                            <span class="step-result absolute" aria-hidden="true">
                                {#if item.status === 'complete'}<Check class="size-4" />{:else}<X class="size-4" />{/if}
                            </span>
                        {:else}
                            {index + 1}
                        {/if}
                    {/key}
                </span>
                <span class:text-muted-foreground={item.status === 'upcoming'}>
                    {item.label}<span class="sr-only">, {item.status}</span>
                </span>
            </li>
        {/each}
    </ol>
</nav>

<style>
    .step-number { animation: show-number 1.2s both; }
    .step-result { animation: show-result 1.2s both; }
    @keyframes show-number { 0%, 60% { opacity: 0; } 100% { opacity: 1; } }
    @keyframes show-result { 0%, 60% { opacity: 1; } 100% { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
        .step-number, .step-result { animation: none; }
        .step-result { display: none; }
    }
</style>
