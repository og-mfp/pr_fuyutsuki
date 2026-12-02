<script lang="ts">
    import ArrowUp from '@lucide/svelte/icons/arrow-up';
    import { Button } from '@/components/ui/button';

    let scrollY = $state(0);
</script>

<svelte:window bind:scrollY />

{#if scrollY > 0}
    <Button
        size="icon-lg"
        class="fixed right-4 bottom-4 z-40 rounded-full shadow-lg"
        aria-label="Scroll to top"
        onclick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}
    >
        <ArrowUp aria-hidden="true" />
    </Button>
{/if}
