<script lang="ts">
	import { useI18n } from '#lib/i18n/index.ts';
	import type { Schematic } from '#lib/schema/model.ts';
	import LayerPanel from './LayerPanel.svelte';
	import MaterialList from './MaterialList.svelte';
	import Viewer3D from './Viewer3D.svelte';

	let { schematic }: { schematic: Schematic } = $props();

	const i18n = useI18n();
	let activeLayer = $state(0);
	const current = $derived(Math.min(Math.max(0, activeLayer), schematic.height - 1));

	function onKeydown(event: KeyboardEvent) {
		if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
		if (event.metaKey || event.ctrlKey || event.altKey) return;
		const target = event.target as HTMLElement | null;
		if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
		const next = Math.min(Math.max(0, current + (event.key === 'ArrowRight' ? 1 : -1)), schematic.height - 1);
		if (next === current) return;
		event.preventDefault();
		activeLayer = next;
	}
</script>

<svelte:window onkeydown={onKeydown} />

<div class="grid gap-5 lg:grid-cols-12 lg:gap-6">
	<section class="panel min-w-0 p-5 sm:p-6 lg:col-span-7">
		<LayerPanel {schematic} bind:activeLayer />
	</section>

	<div class="flex min-w-0 flex-col gap-5 lg:col-span-5 lg:gap-6">
		<section class="panel p-5 sm:p-6">
			<h2 class="mb-4 text-base font-medium">{i18n.t('viewer3d.title')}</h2>
			<Viewer3D {schematic} activeLayer={current} />
		</section>

		<section class="panel p-5 sm:p-6">
			<MaterialList materials={schematic.materials} />
		</section>
	</div>
</div>
