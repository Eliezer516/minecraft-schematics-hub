<script lang="ts">
	import { resolve } from '$app/paths';
	import SchematicViewer from '#lib/components/SchematicViewer.svelte';
	import { copyText, downloadText } from '#lib/download.ts';
	import { useI18n } from '#lib/i18n/index.ts';
	import cottage from '#lib/samples/cottage.mcsch?raw';
	import { resolveDifficulty } from '#lib/schema/model.ts';
	import { parseSchematic, schematicFileName } from '#lib/schema/parse.ts';

	const i18n = useI18n();
	const parsed = parseSchematic(cottage, { fallbackName: 'Oak Cottage' });
	const schematic = parsed.ok ? parsed.schematic : null;
	const difficulty = schematic
		? resolveDifficulty(
				schematic.meta.difficulty,
				schematic.materials.reduce((sum, material) => sum + material.count, 0)
			)
		: null;

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function copy() {
		copied = (await copyText(cottage)) ? true : false;
		clearTimeout(timer);
		if (copied) timer = setTimeout(() => (copied = false), 2000);
	}

	function download() {
		if (schematic) downloadText(schematicFileName(schematic), cottage);
	}
</script>

<svelte:head>
	<title>{i18n.t('meta.exampleTitle')}</title>
</svelte:head>

<div class="mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-12">
	<p class="text-sm font-medium text-ink/56">{i18n.t('nav.example')}</p>

	{#if schematic}
		<header class="mt-2 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
			<div class="min-w-0">
				<h1 class="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
					{schematic.meta.name}
				</h1>
				<div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-ink/64">
					{#if schematic.meta.author}
						<span>{i18n.t('search.by', { owner: schematic.meta.author })}</span>
					{/if}
					<span class="tabular-nums">{i18n.t('viewer.width', { n: schematic.width })}</span>
					<span class="tabular-nums">{i18n.t('viewer.depth', { n: schematic.depth })}</span>
					<span class="tabular-nums">{i18n.t('viewer.height', { n: schematic.height })}</span>
				</div>
				{#if difficulty}
					<div class="mt-3 flex flex-wrap gap-1.5">
						<span class="tag">
							{i18n.t('difficulty.label')}: {i18n.t(`difficulty.${difficulty}`)}
						</span>
						{#each schematic.meta.tags as tag (tag)}
							<span class="tag">{tag}</span>
						{/each}
					</div>
				{/if}
			</div>

			<div class="flex flex-wrap gap-2">
				<button type="button" class="btn btn-secondary" onclick={copy}>
					{copied ? i18n.t('viewer.copied') : i18n.t('viewer.exampleCopy')}
				</button>
				<button type="button" class="btn btn-secondary" onclick={download}>
					{i18n.t('viewer.download')}
				</button>
				<a href="{resolve('/nuevo')}?example=1" class="btn btn-primary">
					{i18n.t('viewer.exampleOpenEditor')}
				</a>
			</div>
		</header>

		<div class="mt-6 flex max-w-3xl flex-col gap-3 rounded-lg bg-ink/[0.035] px-4 py-3.5 text-sm leading-relaxed text-ink/64 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
			<p>{i18n.t('viewer.exampleNotice')}</p>
			<a href={resolve('/formato')} class="link shrink-0">{i18n.t('nav.format')}</a>
		</div>

		<div class="mt-8">
			<SchematicViewer {schematic} />
		</div>
	{:else}
		<div class="panel mt-6 max-w-2xl p-6">
			<p class="text-sm text-danger">{i18n.t('viewer.parseTitle')}</p>
		</div>
	{/if}
</div>
