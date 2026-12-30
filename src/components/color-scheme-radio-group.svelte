<script lang="ts">
	import type {} from "@acdh-oeaw/color-schemes";
	import type { Snippet } from "svelte";

	type ColorScheme = "system" | "dark" | "light";

	interface Props {
		colorSchemes: Record<ColorScheme, string>;
		label: string;
		dark?: Snippet;
		light?: Snippet;
		system?: Snippet;
		/** Unused. Astro types named-slot fragments as children. */
		children?: Snippet;
	}

	const { colorSchemes, label, ...icons }: Props = $props();

	let colorSchemeState = $state(window.__colorScheme.get());

	$effect(() => {
		return window.__colorScheme.subscribe(() => {
			colorSchemeState = window.__colorScheme.get();
		});
	});

	const selectedValue = $derived<ColorScheme>(
		colorSchemeState.kind === "system" ? "system" : colorSchemeState.colorScheme,
	);

	function onChange(value: ColorScheme) {
		window.__colorScheme.set(value === "system" ? null : value);
	}
</script>

<div
	aria-label={label}
	class="flex w-fit gap-x-0.5 rounded-full bg-neutral-950/5 p-0.75 dark:bg-white/10"
	role="radiogroup"
>
	<!-- Forced colors remove rings and replace backgrounds, except for system colors. -->
	{#each Object.entries(colorSchemes) as [value, label] (value)}
		{@const icon = icons[value as ColorScheme]}
		<label
			class="relative rounded-full p-1.5 outline-offset-2 outline-focus-outline has-checked:bg-white has-checked:ring has-checked:ring-neutral-500 has-focus-visible:outline-2 dark:has-checked:bg-neutral-700 dark:has-checked:ring-neutral-400 forced-colors:has-checked:bg-[SelectedItem] forced-colors:has-checked:text-[SelectedItemText]"
			title={label}
		>
			<input
				class="sr-only"
				checked={value === selectedValue}
				name="color-scheme"
				onchange={(event) => {
					onChange(event.currentTarget.value as ColorScheme);
				}}
				type="radio"
				{value}
			/>
			{@render icon?.()}
			<span class="sr-only">{label}</span>
		</label>
	{/each}
</div>
