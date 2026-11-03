<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '@/lib/utils.js';

	let {
		ref = $bindable(null),
		viewportRef = $bindable(null),
		class: className,
		viewportClass = '',
		orientation = 'vertical',
		children,
		...restProps
	}: HTMLAttributes<HTMLDivElement> & {
		ref?: HTMLDivElement | null;
		viewportRef?: HTMLDivElement | null;
		viewportClass?: string;
		orientation?: 'vertical' | 'horizontal' | 'both';
		children?: Snippet;
	} = $props();
</script>

<div bind:this={ref} data-slot="scroll-area" class={cn('relative', className)} {...restProps}>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		bind:this={viewportRef}
		data-slot="scroll-area-viewport"
		role="region"
		aria-label="Scrollable content"
		tabindex="0"
		class={cn(
			'viewport size-full rounded-[inherit] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
			orientation === 'horizontal' ? 'overflow-x-auto overflow-y-hidden' : orientation === 'both' ? 'overflow-auto' : 'overflow-y-auto overflow-x-hidden',
			viewportClass
		)}
	>
		{@render children?.()}
	</div>
</div>

<style>
	.viewport {
		scrollbar-width: thin;
		scrollbar-color: transparent transparent;
	}
	.viewport:hover,
	.viewport:focus-visible {
		scrollbar-color: var(--border) transparent;
	}
	@media (hover: none) {
		.viewport { scrollbar-color: var(--border) transparent; }
	}
</style>
