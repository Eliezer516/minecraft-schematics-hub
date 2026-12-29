<script lang="ts">
	import { colorForBlock } from '#lib/schema/colors.ts';
	import { isAir, prettyBlock, type Schematic } from '#lib/schema/model.ts';
	import { useI18n } from '#lib/i18n/index.ts';
	import BlockGrid from './BlockGrid.svelte';

	let {
		schematic,
		activeLayer = $bindable(0)
	}: {
		schematic: Schematic;
		activeLayer?: number;
	} = $props();

	const i18n = useI18n();

	const total = $derived(schematic.height);
	const current = $derived(Math.min(Math.max(0, activeLayer), total - 1));
	const rows = $derived(schematic.layers[current] ?? []);

	const layerMaterials = $derived.by(() => {
		const counts = new Map<string, number>();
		for (const row of rows) {
			for (const ch of row) {
				const block = schematic.palette[ch];
				if (!block || isAir(block)) continue;
				counts.set(block, (counts.get(block) ?? 0) + 1);
			}
		}
		return [...counts.entries()]
			.map(([block, count]) => ({ block, count }))
			.sort((a, b) => b.count - a.count || a.block.localeCompare(b.block));
	});

	function go(layer: number) {
		activeLayer = Math.min(Math.max(0, layer), total - 1);
	}
</script>

<div>
	<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
		<div>
			<h2 class="text-base font-medium">{i18n.t('layers.title')}</h2>
			<p class="mt-0.5 text-sm text-ink/56">{i18n.t('layers.fromBottom')}</p>
		</div>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				class="btn-icon"
				onclick={() => go(current - 1)}
				disabled={current === 0}
				aria-label={i18n.t('layers.prev')}
			>
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
					<path d="M10 3.5 5.5 8l4.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			</button>
			<span class="min-w-32 text-center text-sm font-medium tabular-nums" aria-live="polite">
				{i18n.t('layers.position', { current: current + 1, total })}
			</span>
			<button
				type="button"
				class="btn-icon"
				onclick={() => go(current + 1)}
				disabled={current === total - 1}
				aria-label={i18n.t('layers.next')}
			>
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
					<path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			</button>
		</div>
	</div>

	<div class="mt-5 rounded-lg bg-ink/[0.025] px-4 py-6 sm:px-6 sm:py-7">
		<BlockGrid
			{rows}
			palette={schematic.palette}
			label={i18n.t('layers.gridLabel', { n: current + 1, w: schematic.width, d: schematic.depth })}
		/>
	</div>

	{#if total > 1}
		<div class="mt-4 flex flex-wrap items-center gap-1.5">
			{#each Array.from({ length: total }, (_, index) => index) as index (index)}
				<button
					type="button"
					class="h-7 min-w-7 rounded-md border px-1.5 text-xs font-medium tabular-nums transition-colors {index === current
						? 'border-ink bg-ink text-white'
						: 'border-ink/15 text-ink/64 hover:bg-ink/5 hover:text-ink'}"
					aria-label={i18n.t('layers.jump', { n: index + 1 })}
					aria-current={index === current ? 'true' : undefined}
					onclick={() => go(index)}
				>
					{index + 1}
				</button>
			{/each}
		</div>
	{/if}

	{#if layerMaterials.length > 0}
		<div class="mt-5">
			<p class="text-sm text-ink/56">{i18n.t('layers.onThisLayer')}</p>
			<ul class="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
				{#each layerMaterials as material (material.block)}
					<li class="flex items-center gap-2">
						<span
							class="h-3.5 w-3.5 shrink-0 rounded-[3px] border border-ink/10"
							style="background:{colorForBlock(material.block)}"
							aria-hidden="true"
						></span>
						<span>{prettyBlock(material.block)}</span>
						<span class="tabular-nums text-ink/56">×{material.count}</span>
					</li>
				{/each}
			</ul>
		</div>
	{/if}
</div>
