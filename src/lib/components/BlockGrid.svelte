<script lang="ts">
	import { colorForBlock } from '#lib/schema/colors.ts';
	import { isAir, prettyBlock } from '#lib/schema/model.ts';

	let {
		rows,
		palette,
		label = '',
		mini = false
	}: {
		rows: string[];
		palette: Record<string, string>;
		label?: string;
		mini?: boolean;
	} = $props();

	const width = $derived(Math.max(1, ...rows.map((row) => row.length)));
	const depth = $derived(Math.max(1, rows.length));

	const isAirCell = (ch: string) => isAir(palette[ch] ?? 'air');
	const cellStyle = (ch: string) => {
		const block = palette[ch] ?? 'air';
		return isAir(block) ? '' : `background:${colorForBlock(block)}`;
	};
	const cellTitle = (ch: string) => {
		const block = palette[ch] ?? 'air';
		return isAir(block) ? undefined : prettyBlock(block);
	};
</script>

{#if mini}
	<div
		role="img"
		aria-label={label || undefined}
		class="grid gap-px overflow-hidden rounded-md bg-ink/10"
		style="grid-template-columns: repeat({width}, 1fr); aspect-ratio: {width} / {depth};"
	>
		{#each rows as row, z (z)}
			{#each [...row] as ch, x (x)}
				<span class={isAirCell(ch) ? 'bg-ink/[0.04]' : ''} style={cellStyle(ch)}></span>
			{/each}
		{/each}
	</div>
{:else}
	<div class="w-full overflow-x-auto">
		<div
			role="img"
			aria-label={label || undefined}
			class="mx-auto grid w-max gap-[2px]"
			style="grid-template-columns: repeat({width}, minmax(10px, 26px));"
		>
			{#each rows as row, z (z)}
				{#each [...row] as ch, x (x)}
					<span
						class="aspect-square rounded-[3px] {isAirCell(ch) ? 'bg-ink/[0.045]' : ''}"
						style={cellStyle(ch)}
						title={cellTitle(ch)}
					></span>
				{/each}
			{/each}
		</div>
	</div>
{/if}
