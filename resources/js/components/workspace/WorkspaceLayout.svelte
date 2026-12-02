<script lang="ts">
    import type { Snippet } from 'svelte';
    import { Toaster } from '@/components/ui/sonner';
    import ScrollToTop from '@/components/shared/ScrollToTop.svelte';
    import { themeState } from '@/lib/theme.svelte';

    let { children }: { children?: Snippet } = $props();
    const { resolvedAppearance } = themeState();
</script>

{@render children?.()}
<ScrollToTop />
<Toaster theme={resolvedAppearance()} richColors />
