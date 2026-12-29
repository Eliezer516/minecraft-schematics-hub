<script lang="ts">
	import { resolve } from '$app/paths';
	import BlockGrid from '#lib/components/BlockGrid.svelte';
	import { formatDate, formatNumber, useI18n } from '#lib/i18n/index.ts';
	import { DIFFICULTIES, MARKER } from '#lib/schema/model.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const i18n = useI18n();
	const difficulties = DIFFICULTIES;

	const steps = $derived([
		{ title: i18n.t('home.how1Title'), text: i18n.t('home.how1Text') },
		{ title: i18n.t('home.how2Title'), text: i18n.t('home.how2Text', { marker: MARKER }) },
		{ title: i18n.t('home.how3Title'), text: i18n.t('home.how3Text') }
	]);

	const title = $derived(
		data.query ? i18n.t('search.resultsFor', { query: data.query }) : i18n.t('search.allResults')
	);
	const filtered = $derived(Boolean(data.tag || data.difficulty));
	const tags = $derived.by(() =>
		data.tag && !data.tags.some((tag) => tag.toLowerCase() === data.tag.toLowerCase())
			? [data.tag, ...data.tags]
			: data.tags
	);

	function filterHref(next: { tag?: string; difficulty?: string }): string {
		const params = new URLSearchParams();
		if (data.query) params.set('q', data.query);
		const tag = next.tag ?? data.tag;
		const difficulty = next.difficulty ?? data.difficulty;
		if (tag) params.set('tag', tag);
		if (difficulty) params.set('difficulty', difficulty);
		const search = params.toString();
		return search ? `?${search}` : '?';
	}
</script>

<svelte:head>
	<title>{i18n.t('meta.homeTitle')}</title>
	<meta name="description" content={i18n.t('home.lede')} />
</svelte:head>

<div class="mx-auto max-w-6xl px-5 sm:px-6">
	<section class="pt-12 sm:pt-20" aria-labelledby="home-heading">
		<p class="text-sm font-medium text-ink/56">{i18n.t('home.eyebrow')}</p>
		<h1
			id="home-heading"
			class="mt-3 max-w-3xl text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]"
		>
			{i18n.t('home.h1')}
		</h1>
		<p class="mt-5 max-w-[62ch] text-lg leading-relaxed text-ink/64">
			{i18n.t('home.lede')}
		</p>

		<form method="GET" action="/" role="search" class="mt-8 flex max-w-2xl flex-col gap-2 sm:flex-row">
			<label for="search-q" class="sr-only">{i18n.t('home.searchLabel')}</label>
			<input
				id="search-q"
				name="q"
				type="search"
				class="field min-w-0 sm:flex-1"
				placeholder={i18n.t('home.searchPlaceholder')}
				value={data.query}
				autocomplete="off"
				spellcheck="false"
			/>
			{#if data.tag}
				<input type="hidden" name="tag" value={data.tag} />
			{/if}
			{#if data.difficulty}
				<input type="hidden" name="difficulty" value={data.difficulty} />
			{/if}
			<button type="submit" class="btn btn-primary h-12 px-6">{i18n.t('home.searchButton')}</button>
		</form>

		<div class="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
			<a href={resolve('/example')} class="link">{i18n.t('home.example')}</a>
		</div>
		<p class="mt-4 max-w-[62ch] text-sm text-ink/56">
			{i18n.t('home.tagNote', { marker: MARKER })}
		</p>
	</section>

	<section class="mt-14 sm:mt-20" aria-labelledby="results-heading">
		<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
			<h2 id="results-heading" class="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
			{#if !data.failed && data.results.length > 0}
				<p class="text-sm text-ink/56">
					{#if filtered}
						{data.results.length === 1
							? i18n.t('search.countFilteredOne', {
									total: formatNumber(i18n.locale, data.total)
								})
							: i18n.t('search.countFilteredMany', {
									shown: formatNumber(i18n.locale, data.results.length),
									total: formatNumber(i18n.locale, data.total)
								})}
					{:else if data.results.length === 1}
						{i18n.t('search.countOne')}
					{:else}
						{i18n.t('search.countMany', { count: formatNumber(i18n.locale, data.results.length) })}
					{/if}
				</p>
			{/if}
		</div>

		{#if !data.failed && data.total > 0}
			<div class="mt-6 flex flex-col gap-3 border-y border-ink/10 py-5">
				{#if tags.length > 0}
					<div
						class="flex flex-wrap items-center gap-2"
						role="group"
						aria-label={i18n.t('search.filterTag')}
					>
						<span class="mr-1 text-sm text-ink/56">{i18n.t('search.filterTag')}</span>
						<a
							href={filterHref({ tag: '' })}
							class="chip"
							aria-current={data.tag ? undefined : 'true'}>{i18n.t('search.allTags')}</a
						>
						{#each tags as tag (tag)}
							<a
								href={filterHref({
									tag: data.tag.toLowerCase() === tag.toLowerCase() ? '' : tag
								})}
								class="chip"
								aria-current={data.tag.toLowerCase() === tag.toLowerCase() ? 'true' : undefined}
								>{tag}</a
							>
						{/each}
					</div>
				{/if}
				<div
					class="flex flex-wrap items-center gap-2"
					role="group"
					aria-label={i18n.t('difficulty.label')}
				>
					<span class="mr-1 text-sm text-ink/56">{i18n.t('difficulty.label')}</span>
					<a
						href={filterHref({ difficulty: '' })}
						class="chip"
						aria-current={data.difficulty ? undefined : 'true'}>{i18n.t('difficulty.all')}</a
					>
					{#each difficulties as value (value)}
						<a
							href={filterHref({ difficulty: data.difficulty === value ? '' : value })}
							class="chip"
							aria-current={data.difficulty === value ? 'true' : undefined}
							>{i18n.t(`difficulty.${value}`)}</a
						>
					{/each}
				</div>
			</div>
		{/if}

		{#if data.failed}
			<div class="panel mt-6 max-w-2xl p-6">
				<h3 class="text-base font-medium">{i18n.t('search.failedTitle')}</h3>
				<p class="mt-2 text-sm leading-relaxed text-ink/64">{i18n.t('search.failedText')}</p>
				<a href={filterHref({})} class="btn btn-secondary mt-4">
					{i18n.t('search.retry')}
				</a>
			</div>
		{:else if data.results.length === 0}
			<div class="panel mt-6 max-w-2xl p-6">
				{#if data.total > 0}
					<h3 class="text-base font-medium">{i18n.t('search.noneFilteredTitle')}</h3>
					<p class="mt-2 max-w-[58ch] text-sm leading-relaxed text-ink/64">
						{i18n.t('search.noneFilteredText', {
							total: formatNumber(i18n.locale, data.total)
						})}
					</p>
					<div class="mt-4 flex flex-wrap gap-3">
						<a href={filterHref({ tag: '', difficulty: '' })} class="btn btn-secondary">
							{i18n.t('search.clearFilters')}
						</a>
						<a href={resolve('/example')} class="btn btn-secondary">{i18n.t('home.example')}</a>
					</div>
				{:else}
					<h3 class="text-base font-medium">{i18n.t('search.noneTitle')}</h3>
					<p class="mt-2 max-w-[58ch] text-sm leading-relaxed text-ink/64">
						{data.query
							? i18n.t('search.noneWithQuery', { query: data.query })
							: i18n.t('search.none', { marker: MARKER })}
					</p>
					<div class="mt-4 flex flex-wrap gap-3">
						{#if data.query}
							<a href="?q=" class="btn btn-secondary">{i18n.t('home.browse')}</a>
						{/if}
						<a href={resolve('/example')} class="btn btn-secondary">{i18n.t('home.example')}</a>
						<a href={resolve('/nuevo')} class="btn btn-primary">{i18n.t('home.ctaNew')}</a>
					</div>
				{/if}
			</div>
		{:else}
			<ul class="mt-6 border-t border-ink/10">
				{#each data.results as item (item.id)}
					<li class="border-b border-ink/10">
						<a
							href={resolve('/gist/[id]', { id: item.id })}
							class="-mx-3 flex gap-4 rounded-lg px-3 py-5 transition-colors hover:bg-ink/[0.03] sm:gap-6"
						>
							<div class="w-[72px] shrink-0 sm:w-28">
								{#if item.thumb}
									<BlockGrid rows={item.thumb.rows} palette={item.thumb.palette} mini />
								{:else}
									<div class="aspect-square rounded-md bg-ink/[0.05]"></div>
								{/if}
							</div>
							<div class="min-w-0 flex-1">
								<h3 class="text-base font-medium tracking-tight sm:text-lg">{item.meta.name}</h3>
								<p class="mt-1 line-clamp-2 text-sm leading-relaxed text-ink/64">
									{item.description || i18n.t('search.noDescription')}
								</p>
								<p class="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/56">
									{#if item.owner}
										<span>{i18n.t('search.by', { owner: item.owner })}</span>
									{/if}
									<span class="tabular-nums">
										{i18n.t('search.dims', { w: item.width, d: item.depth, h: item.height })}
									</span>
									<span>
										{item.height === 1
											? i18n.t('search.layersOne')
											: i18n.t('search.layersMany', { count: formatNumber(i18n.locale, item.height) })}
									</span>
									<span>
										{item.blockCount === 1
											? i18n.t('search.blocksOne')
											: i18n.t('search.blocksMany', { count: formatNumber(i18n.locale, item.blockCount) })}
									</span>
									{#if item.updatedAt}
										<span>{i18n.t('search.updated', { date: formatDate(i18n.locale, item.updatedAt) })}</span>
									{/if}
								</p>
								<div class="mt-3 flex flex-wrap gap-1.5">
									<span class="tag">
										{i18n.t('difficulty.label')}: {i18n.t(`difficulty.${item.difficulty}`)}
									</span>
									{#each item.meta.tags as tag (tag)}
										<span class="tag">{tag}</span>
									{/each}
								</div>
							</div>
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</section>

	<section class="mt-16 border-t border-ink/10 pt-10 sm:mt-24 sm:pt-12" aria-labelledby="how-heading">
		<h2 id="how-heading" class="text-2xl font-semibold tracking-tight sm:text-3xl">
			{i18n.t('home.howTitle')}
		</h2>
		<ol class="mt-8 grid gap-8 sm:grid-cols-3 sm:gap-10">
			{#each steps as step, index (step.title)}
				<li>
					<span class="font-mono text-sm text-ink/56 tabular-nums">0{index + 1}</span>
					<h3 class="mt-2 text-base font-medium">{step.title}</h3>
					<p class="mt-1.5 max-w-[38ch] text-[15px] leading-relaxed text-ink/64">{step.text}</p>
				</li>
			{/each}
		</ol>
		<div class="mt-10 flex flex-wrap gap-3">
			<a href={resolve('/nuevo')} class="btn btn-primary">{i18n.t('home.ctaNew')}</a>
			<a href={resolve('/formato')} class="btn btn-secondary">{i18n.t('home.ctaFormat')}</a>
		</div>
	</section>
</div>
