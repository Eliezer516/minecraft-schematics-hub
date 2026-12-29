<script lang="ts">
	import { resolve } from '$app/paths';
	import ErrorList from '#lib/components/ErrorList.svelte';
	import SchematicViewer from '#lib/components/SchematicViewer.svelte';
	import { copyText, downloadText } from '#lib/download.ts';
	import { formatDate, useI18n } from '#lib/i18n/index.ts';
	import { MARKER, resolveDifficulty } from '#lib/schema/model.ts';
	import { schematicFileName } from '#lib/schema/parse.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const i18n = useI18n();

	const view = $derived(data.view);
	const gist = $derived(view.gist);
	const parsed = $derived(view.parsed);
	const checks = $derived(view.checks);
	const schematic = $derived(parsed?.ok ? parsed.schematic : null);
	const errors = $derived(parsed && !parsed.ok ? parsed.errors : null);
	const ownerUrl = $derived(gist?.owner ? `https://gist.github.com/${gist.owner}` : null);

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function copy() {
		if (!view.source) return;
		copied = await copyText(view.source);
		clearTimeout(timer);
		if (copied) timer = setTimeout(() => (copied = false), 2000);
	}

	function download() {
		if (!view.source || !schematic) return;
		downloadText(schematicFileName(schematic), view.source);
	}

	const name = $derived(schematic?.meta.name ?? view.filename ?? 'Gist');
	const author = $derived(schematic?.meta.author);
	const difficulty = $derived(
		schematic
			? resolveDifficulty(
					schematic.meta.difficulty,
					schematic.materials.reduce((sum, material) => sum + material.count, 0)
				)
			: null
	);
</script>

<svelte:head>
	<title>{i18n.t('meta.gistTitle', { name })}</title>
</svelte:head>

<div class="mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-12">
	<a
		href={resolve('/')}
		class="inline-flex items-center gap-1 text-sm text-ink/64 transition-colors hover:text-ink"
	>
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
			<path d="M9.5 3.5 5 8l4.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
		</svg>
		{i18n.t('viewer.searchLink')}
	</a>

	{#if !gist}
		<div class="panel mt-6 max-w-2xl p-6 sm:p-8">
			<h1 class="text-2xl font-semibold tracking-tight">{i18n.t('viewer.notFoundTitle')}</h1>
			<p class="mt-2 max-w-prose text-ink/64">{i18n.t('viewer.notFoundText')}</p>
			<a href={resolve('/')} class="btn btn-primary mt-6">{i18n.t('viewer.searchLink')}</a>
		</div>
	{:else}
		<header class="mt-5 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
			<div class="min-w-0">
				<h1 class="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{name}</h1>

				<div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-ink/64">
					{#if author}
						<span>{i18n.t('search.by', { owner: author })}</span>
					{:else if ownerUrl}
						<span>
							{i18n.t('search.by', { owner: '' }).trim()}
							<a class="link" href={ownerUrl} target="_blank" rel="noreferrer">{gist.owner}</a>
						</span>
					{/if}
					{#if schematic}
						<span class="tabular-nums">{i18n.t('viewer.width', { n: schematic.width })}</span>
						<span class="tabular-nums">{i18n.t('viewer.depth', { n: schematic.depth })}</span>
						<span class="tabular-nums">{i18n.t('viewer.height', { n: schematic.height })}</span>
					{/if}
					{#if gist.updatedAt}
						<span>{i18n.t('viewer.updated', { date: formatDate(i18n.locale, gist.updatedAt) })}</span>
					{/if}
				</div>

				{#if schematic && difficulty}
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

			{#if view.source}
				<div class="flex flex-wrap gap-2">
					<a class="btn btn-secondary" href={gist.htmlUrl} target="_blank" rel="noreferrer">
						{i18n.t('viewer.openGist')}
						<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
							<path d="M6 3.5h6.5V10M12.5 3.5 4 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</a>
					<button type="button" class="btn btn-secondary" onclick={copy}>
						{copied ? i18n.t('viewer.copied') : i18n.t('viewer.copy')}
					</button>
					{#if schematic}
						<button type="button" class="btn btn-primary" onclick={download}>
							{i18n.t('viewer.download')}
						</button>
					{/if}
				</div>
			{/if}
		</header>

		{#if !checks.tag || (!checks.filename && view.filename)}
			<div class="mt-6 max-w-3xl space-y-2">
				{#if !checks.tag}
					<p class="rounded-lg bg-warning/[0.08] px-4 py-3 text-sm text-warning" role="status">
						{i18n.t('viewer.warnTag', { marker: MARKER })}
					</p>
				{/if}
				{#if !checks.filename && view.filename}
					<p class="rounded-lg bg-warning/[0.08] px-4 py-3 text-sm text-warning" role="status">
						{i18n.t('viewer.warnFile', { file: view.filename })}
					</p>
				{/if}
			</div>
		{/if}

		{#if schematic}
			<div class="mt-8">
				<SchematicViewer {schematic} />
			</div>
		{:else}
			<div class="panel mt-8 max-w-2xl p-6 sm:p-8">
				<h2 class="text-lg font-medium">{i18n.t('viewer.parseTitle')}</h2>
				<p class="mt-1 text-sm text-ink/64">{i18n.t('viewer.parseText')}</p>
				{#if errors}
					<div class="mt-5">
						<ErrorList {errors} />
					</div>
				{/if}
			</div>
		{/if}
	{/if}
</div>
