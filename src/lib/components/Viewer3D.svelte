<script lang="ts">
	import { useI18n } from '#lib/i18n/index.ts';
	import type { Schematic } from '#lib/schema/model.ts';
	import type { Viewer3DHandle } from '#lib/three-view.ts';

	let {
		schematic,
		activeLayer = null
	}: {
		schematic: Schematic;
		activeLayer?: number | null;
	} = $props();

	const i18n = useI18n();

	let host = $state<HTMLDivElement>();
	let view = $state.raw<Viewer3DHandle | null>(null);
	let failed = $state(false);

	$effect(() => {
		const el = host;
		if (!el) return;
		let disposed = false;
		import('#lib/three-view.ts')
			.then(({ createViewer }) => {
				if (disposed) return;
				try {
					view = createViewer(el);
				} catch {
					failed = true;
				}
			})
			.catch(() => {
				if (!disposed) failed = true;
			});
		return () => {
			disposed = true;
			view?.dispose();
			view = null;
		};
	});

	$effect(() => {
		view?.setSchematic(schematic);
	});

	$effect(() => {
		view?.setActiveLayer(activeLayer);
	});
</script>

<div class="overflow-hidden rounded-lg bg-ink/[0.03]">
	<div class="relative">
		<div
			bind:this={host}
			class="h-[280px] w-full sm:h-[340px]"
			role="img"
			aria-label={i18n.t('viewer3d.label', { name: schematic.meta.name })}
		></div>
		{#if failed}
			<div class="absolute inset-0 flex items-center justify-center bg-canvas p-6 text-center text-sm text-ink/64">
				{i18n.t('viewer3d.failed')}
			</div>
		{/if}
	</div>
	{#if !failed}
		<p class="border-t border-ink/10 px-3 py-2 text-xs text-ink/56">{i18n.t('viewer3d.hint')}</p>
	{/if}
</div>
