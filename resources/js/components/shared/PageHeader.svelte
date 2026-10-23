<script lang="ts">
    import type { Snippet } from 'svelte';
    import { cn } from '@/lib/utils';

    type Props = { title: string; description?: string; actions?: Snippet; class?: string };
    let { title, description, actions, class: className }: Props = $props();
</script>

<header class={cn('flex flex-wrap items-center justify-between gap-3', className)}>
    <div>
        <h1 class="text-2xl font-semibold">{title}</h1>
        {#if description}<p class="text-muted-foreground">{description}</p>{/if}
    </div>
    {#if actions}{@render actions()}{/if}
</header>
