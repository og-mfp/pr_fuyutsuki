<script lang="ts">
	import { tick } from "svelte";
	import CheckIcon from "@lucide/svelte/icons/check";
	import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
	import * as Command from "@/components/ui/command";
	import * as Popover from "@/components/ui/popover";
	import { Button } from "@/components/ui/button";
	import { cn } from "@/lib/utils.js";

	export type SearchableSelectOption = { value: string; label: string };

	let {
		options,
		value = $bindable(""),
		onValueChange,
		id,
		name,
		placeholder = "Select an option",
		searchPlaceholder = "Search options",
		emptyMessage = "No options found.",
		disabled = false,
		"aria-invalid": invalid,
		class: className,
	}: {
		options: SearchableSelectOption[];
		value?: string;
		onValueChange?: (value: string) => void;
		id?: string;
		name?: string;
		placeholder?: string;
		searchPlaceholder?: string;
		emptyMessage?: string;
		disabled?: boolean;
		"aria-invalid"?: boolean;
		class?: string;
	} = $props();

	let open = $state(false);
	let trigger = $state<HTMLButtonElement | null>(null);
	const selected = $derived(options.find((option) => option.value === value));

	async function choose(option: SearchableSelectOption) {
		value = option.value;
		onValueChange?.(value);
		open = false;
		await tick();
		trigger?.focus();
	}
</script>

{#if name}<input type="hidden" {name} {value} />{/if}
<Popover.Root bind:open>
	<Popover.Trigger bind:ref={trigger}>
		{#snippet child({ props })}
			<Button
				{...props}
				{id}
				variant="outline"
				class={cn("w-full justify-between font-normal", className)}
				role="combobox"
				aria-expanded={open}
				aria-invalid={invalid}
				{disabled}
			>
				<span class={cn(!selected && "text-muted-foreground")}>
					{selected?.label ?? placeholder}
				</span>
				<ChevronDownIcon class="size-4 shrink-0 opacity-50" aria-hidden="true" />
			</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content class="w-72 p-0" align="start">
		<Command.Root>
			<Command.Input placeholder={searchPlaceholder} />
			<Command.List>
				<Command.Empty>{emptyMessage}</Command.Empty>
				<Command.Group>
					{#each options as option (option.value)}
						<Command.Item
							value={option.label}
							onSelect={() => void choose(option)}
						>
							{option.label}
							<CheckIcon
								class={cn("ml-auto size-4", value === option.value ? "opacity-100" : "opacity-0")}
								aria-hidden="true"
							/>
						</Command.Item>
					{/each}
				</Command.Group>
			</Command.List>
		</Command.Root>
	</Popover.Content>
</Popover.Root>
