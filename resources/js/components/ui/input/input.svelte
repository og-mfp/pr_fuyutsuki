<script lang="ts" module>
	import { type VariantProps, tv } from "tailwind-variants";
	import { type WithElementRef } from "@/lib/utils.js";
	import type { HTMLInputAttributes, HTMLInputTypeAttribute } from "svelte/elements";

	type InputType = Exclude<HTMLInputTypeAttribute, "file">;

	export const inputVariants = tv({
		base: "dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 rounded-lg border bg-transparent transition-colors file:text-sm file:font-medium focus-visible:ring-3 aria-invalid:ring-3 w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
		variants: {
			variant: {
				default: "",
				warning: "border-warning focus-visible:border-warning focus-visible:ring-warning/20",
				danger: "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20",
				success: "border-success focus-visible:border-success focus-visible:ring-success/20",
				info: "border-info focus-visible:border-info focus-visible:ring-info/20",
			},
			size: {
				xs: "h-6 px-2 text-xs file:h-4 file:text-xs",
				sm: "h-7 px-2.5 text-sm file:h-5",
				default: "h-8 px-2.5 py-1 text-base file:h-6 md:text-sm",
				lg: "h-9 px-3 py-1 text-base file:h-7",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	});

	export type InputVariant = VariantProps<typeof inputVariants>["variant"];
	export type InputSize = VariantProps<typeof inputVariants>["size"];
	export type InputProps = WithElementRef<
		Omit<HTMLInputAttributes, "type" | "size"> &
			({ type: "file"; files?: FileList } | { type?: InputType; files?: undefined })
	> & {
		variant?: InputVariant;
		size?: InputSize;
	};
</script>

<script lang="ts">
	import { cn } from "@/lib/utils.js";

	let {
		ref = $bindable(null),
		value = $bindable(),
		type,
		files = $bindable(),
		variant = "default",
		size = "default",
		class: className,
		"data-slot": dataSlot = "input",
		...restProps
	}: InputProps = $props();
</script>

{#if type === "file"}
	<input
		bind:this={ref}
		data-slot={dataSlot}
		class={cn(inputVariants({ variant, size }), className)}
		type="file"
		bind:files
		bind:value
		{...restProps}
	/>
{:else}
	<input
		bind:this={ref}
		data-slot={dataSlot}
		class={cn(inputVariants({ variant, size }), className)}
		{type}
		bind:value
		{...restProps}
	/>
{/if}
