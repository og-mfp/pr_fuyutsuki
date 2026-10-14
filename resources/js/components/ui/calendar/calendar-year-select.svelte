<script lang="ts">
	import { Calendar as CalendarPrimitive } from "bits-ui";
	import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
	import { Button } from "@/components/ui/button";
	import * as DropdownMenu from "@/components/ui/dropdown-menu";
	import type { WithoutChildrenOrChild } from "@/lib/utils.js";

	type Props = Omit<WithoutChildrenOrChild<CalendarPrimitive.YearSelectProps>, "value"> & {
		value?: number;
		onValueChange?: (value: number) => void;
	};

	let {
		ref = $bindable(null),
		class: className,
		value,
		onValueChange,
		disabled = false,
		"aria-label": ariaLabel = "Select a year",
		...restProps
	}: Props = $props();
</script>

<CalendarPrimitive.YearSelect bind:ref {disabled} aria-label={ariaLabel} {...restProps}>
	{#snippet child({ yearItems, selectedYearItem })}
		<DropdownMenu.Root>
			<DropdownMenu.Trigger>
				{#snippet child({ props: triggerProps })}
					<Button
						{...triggerProps}
						variant="outline"
						size="sm"
						class={className}
						{disabled}
						aria-label={ariaLabel}
					>
						{yearItems.find((item) => item.value === value)?.label || selectedYearItem.label}
						<ChevronDownIcon data-icon="inline-end" />
					</Button>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align="start">
				<DropdownMenu.RadioGroup
					value={String(value ?? selectedYearItem.value)}
					onValueChange={(nextValue) => onValueChange?.(Number(nextValue))}
				>
					{#each yearItems as yearItem (yearItem.value)}
						<DropdownMenu.RadioItem value={String(yearItem.value)} closeOnSelect>
							{yearItem.label}
						</DropdownMenu.RadioItem>
					{/each}
				</DropdownMenu.RadioGroup>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	{/snippet}
</CalendarPrimitive.YearSelect>
