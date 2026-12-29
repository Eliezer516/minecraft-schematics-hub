<script lang="ts">
	import { colorForBlock } from '#lib/schema/colors.ts';
	import { prettyBlock, type MaterialCount } from '#lib/schema/model.ts';
	import { formatNumber, useI18n } from '#lib/i18n/index.ts';

	let { materials }: { materials: MaterialCount[] } = $props();

	const i18n = useI18n();
	const total = $derived(materials.reduce((sum, material) => sum + material.count, 0));
</script>

<div>
	<div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
		<h2 class="text-base font-medium">{i18n.t('materials.title')}</h2>
		<p class="text-sm text-ink/56">
			{total === 1
				? i18n.t('materials.totalOne')
				: i18n.t('materials.totalMany', { count: formatNumber(i18n.locale, total) })}
		</p>
	</div>

	{#if materials.length === 0}
		<p class="mt-3 text-sm text-ink/56">{i18n.t('materials.empty')}</p>
	{:else}
		<ul class="mt-3 grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
			{#each materials as material (material.block)}
				<li class="flex items-center gap-3 py-2 text-sm">
					<span
						class="h-4 w-4 shrink-0 rounded-[4px] border border-ink/10"
						style="background:{colorForBlock(material.block)}"
						aria-hidden="true"
					></span>
					<span class="min-w-0 flex-1 truncate" title={material.block}>{prettyBlock(material.block)}</span>
					<span class="tabular-nums text-ink/64">{formatNumber(i18n.locale, material.count)}</span>
				</li>
			{/each}
		</ul>
	{/if}
</div>
