<script lang="ts">
    import type { Snippet } from 'svelte';
    import { Toaster } from '@/components/ui/sonner';
    import { themeState } from '@/lib/theme.svelte';

    let { children }: { children?: Snippet } = $props();
    const { resolvedAppearance } = themeState();
</script>

{@render children?.()}
<Toaster theme={resolvedAppearance()} richColors />
