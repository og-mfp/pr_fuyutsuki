<script lang="ts">
	import { Calendar as CalendarPrimitive } from "bits-ui";
	import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
	import { Button } from "@/components/ui/button";
	import * as DropdownMenu from "@/components/ui/dropdown-menu";
	import type { WithoutChildrenOrChild } from "@/lib/utils.js";

	type Props = Omit<WithoutChildrenOrChild<CalendarPrimitive.MonthSelectProps>, "value"> & {
		value?: number;
		onValueChange?: (value: number) => void;
	};

	let {
		ref = $bindable(null),
		class: className,
		value,
		onValueChange,
		disabled = false,
		"aria-label": ariaLabel = "Select a month",
		...restProps
	}: Props = $props();
</script>

<CalendarPrimitive.MonthSelect bind:ref {disabled} aria-label={ariaLabel} {...restProps}>
	{#snippet child({ monthItems, selectedMonthItem })}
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
						{monthItems.find((item) => item.value === value)?.label || selectedMonthItem.label}
						<ChevronDownIcon data-icon="inline-end" />
					</Button>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align="start">
				<DropdownMenu.RadioGroup
					value={String(value ?? selectedMonthItem.value)}
					onValueChange={(nextValue) => onValueChange?.(Number(nextValue))}
				>
					{#each monthItems as monthItem (monthItem.value)}
						<DropdownMenu.RadioItem value={String(monthItem.value)} closeOnSelect>
							{monthItem.label}
						</DropdownMenu.RadioItem>
					{/each}
				</DropdownMenu.RadioGroup>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	{/snippet}
</CalendarPrimitive.MonthSelect>
