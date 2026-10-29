<script lang="ts">
	import { Button } from "@/components/ui/button";
	import * as DropdownMenu from "@/components/ui/dropdown-menu";
	import * as ScrollArea from "@/components/ui/scroll-area";
	import Root from "./button-group.svelte";

	let {
		items,
		value,
		onValueChange,
	}: {
		items: { value: string; label: string }[];
		value: string;
		onValueChange: (value: string) => void;
	} = $props();
	const selectedItem = $derived(items.find((item) => item.value === value));
</script>

<ScrollArea.Root orientation="horizontal" class="hidden max-w-full scroll-fade-x md:block" viewportClass="scrollbar-none">
	<Root>
		{#each items as item (item.value)}
			<Button type="button" variant={value === item.value ? "default" : "outline"} class={value === item.value ? "font-semibold" : undefined} onclick={() => onValueChange(item.value)}>{item.label}</Button>
		{/each}
	</Root>
</ScrollArea.Root>
<div class="md:hidden">
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}<Button {...props} variant="outline" class="w-full justify-between font-semibold">Selected: {selectedItem?.label ?? value}<span aria-hidden="true">⌄</span></Button>{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content>
			{#each items as item (item.value)}
				<DropdownMenu.Item onclick={() => onValueChange(item.value)}>{item.label}</DropdownMenu.Item>
			{/each}
		</DropdownMenu.Content>
	</DropdownMenu.Root>
</div>
