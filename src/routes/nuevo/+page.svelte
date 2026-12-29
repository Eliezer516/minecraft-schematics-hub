<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import ErrorList from '#lib/components/ErrorList.svelte';
	import LayerPanel from '#lib/components/LayerPanel.svelte';
	import MaterialList from '#lib/components/MaterialList.svelte';
	import Viewer3D from '#lib/components/Viewer3D.svelte';
	import { copyText, downloadText } from '#lib/download.ts';
	import { gistIdFromInput } from '#lib/gist-url.ts';
	import { useI18n } from '#lib/i18n/index.ts';
	import cottage from '#lib/samples/cottage.mcsch?raw';
	import starter from '#lib/samples/starter.mcsch?raw';
	import { MARKER } from '#lib/schema/model.ts';
	import { gistDescription, parseSchematic, schematicFileName } from '#lib/schema/parse.ts';

	const i18n = useI18n();

	let content = $state(page.url.searchParams.has('example') ? cottage : starter);
	const parsed = $derived(parseSchematic(content, { fallbackName: i18n.t('editor.untitled') }));
	const schematic = $derived(parsed.ok ? parsed.schematic : null);
	const fileName = $derived(schematic ? schematicFileName(schematic) : 'schematic.mcsch');
	const description = $derived(schematic ? gistDescription(schematic) : MARKER);

	let activeLayer = $state(0);
	const current = $derived(schematic ? Math.min(Math.max(0, activeLayer), schematic.height - 1) : 0);

	let tab = $state<'layers' | '3d' | 'blocks'>('layers');
	const tabs = $derived([
		{ id: 'layers' as const, label: i18n.t('editor.tabLayers') },
		{ id: '3d' as const, label: i18n.t('editor.tab3d') },
		{ id: 'blocks' as const, label: i18n.t('editor.tabBlocks') }
	]);

	let copied = $state<'file' | 'desc' | null>(null);
	let copyFailed = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	async function copy(kind: 'file' | 'desc') {
		const ok = await copyText(kind === 'file' ? content : description);
		copyFailed = !ok;
		copied = ok ? kind : null;
		clearTimeout(copyTimer);
		if (ok) copyTimer = setTimeout(() => (copied = null), 2000);
	}

	function download() {
		downloadText(fileName, content);
	}

	let gistUrl = $state('');
	let checkError = $state('');

	function checkGist(event: SubmitEvent) {
		event.preventDefault();
		const id = gistIdFromInput(gistUrl);
		if (!id) {
			checkError = i18n.t('editor.checkInvalid');
			return;
		}
		checkError = '';
		goto(resolve('/gist/[id]', { id }));
	}
</script>

<svelte:head>
	<title>{i18n.t('meta.newTitle')}</title>
</svelte:head>

<div class="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-14">
	<header class="max-w-2xl">
		<h1 class="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
			{i18n.t('editor.title')}
		</h1>
		<p class="mt-3 text-lg leading-relaxed text-ink/64">{i18n.t('editor.lede')}</p>
	</header>

	<div class="mt-8 grid gap-5 lg:grid-cols-12 lg:gap-6">
		<section class="panel flex min-w-0 flex-col lg:col-span-6" aria-labelledby="source-heading">
			<div class="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-3.5">
				<h2 id="source-heading" class="text-base font-medium">{i18n.t('editor.source')}</h2>
				{#if parsed.ok}
					<span class="inline-flex items-center gap-1.5 text-sm text-ink/64">
						<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
							<path d="m3.5 8.5 3 3 6-7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
						{i18n.t('editor.valid')}
					</span>
				{:else}
					<span class="text-sm font-medium text-danger" role="status">
						{parsed.errors.length === 1
							? i18n.t('editor.invalidOne')
							: i18n.t('editor.invalidMany', { count: parsed.errors.length })}
					</span>
				{/if}
			</div>

			<label for="source" class="sr-only">{i18n.t('editor.source')}</label>
			<textarea
				id="source"
				bind:value={content}
				spellcheck="false"
				autocapitalize="off"
				autocomplete="off"
				class="min-h-[440px] w-full flex-1 resize-y rounded-b-xl bg-canvas p-5 font-mono text-[13px] leading-relaxed text-ink focus-visible:outline-offset-[-2px] sm:min-h-[560px]"
			></textarea>

			{#if !parsed.ok}
				<div class="border-t border-ink/10 px-5 py-4" role="alert">
					<ErrorList errors={parsed.errors} />
				</div>
			{/if}
		</section>

		<section class="panel min-w-0 p-5 sm:p-6 lg:col-span-6" aria-labelledby="preview-heading">
			<div class="flex flex-wrap items-center justify-between gap-3">
				<h2 id="preview-heading" class="text-base font-medium">{i18n.t('editor.preview')}</h2>
				<div class="seg" role="group" aria-label={i18n.t('editor.preview')}>
					{#each tabs as item (item.id)}
						<button type="button" aria-pressed={tab === item.id} onclick={() => (tab = item.id)}>
							{item.label}
						</button>
					{/each}
				</div>
			</div>

			{#if schematic}
				<div class="mt-5">
					{#if tab === 'layers'}
						<LayerPanel {schematic} bind:activeLayer />
					{:else if tab === '3d'}
						<Viewer3D {schematic} activeLayer={current} />
					{:else}
						<MaterialList materials={schematic.materials} />
					{/if}
				</div>
			{:else}
				<p class="mt-6 text-sm text-ink/56">{i18n.t('editor.previewEmpty')}</p>
			{/if}
		</section>
	</div>

	<section class="mt-16 sm:mt-24" aria-labelledby="publish-heading">
		<div class="max-w-2xl">
			<h2 id="publish-heading" class="text-2xl font-semibold tracking-tight sm:text-3xl">
				{i18n.t('editor.publishTitle')}
			</h2>
			<p class="mt-3 leading-relaxed text-ink/64">{i18n.t('editor.publishLede')}</p>
		</div>

		<ol class="mt-8 grid gap-x-12 gap-y-10 sm:grid-cols-2">
			<li>
				<span class="font-mono text-sm text-ink/56 tabular-nums">01</span>
				<h3 class="mt-2 text-base font-medium">{i18n.t('editor.step1Title')}</h3>
				<p class="mt-1.5 max-w-[46ch] text-[15px] leading-relaxed text-ink/64">
					{i18n.t('editor.step1Text', { file: fileName })}
				</p>
				<div class="mt-4 flex flex-wrap gap-2">
					<button type="button" class="btn btn-primary" onclick={() => copy('file')}>
						{copied === 'file' ? i18n.t('viewer.copied') : i18n.t('editor.copyFile')}
					</button>
					<button type="button" class="btn btn-secondary" onclick={download}>
						{i18n.t('editor.download', { file: fileName })}
					</button>
				</div>
			</li>

			<li>
				<span class="font-mono text-sm text-ink/56 tabular-nums">02</span>
				<h3 class="mt-2 text-base font-medium">{i18n.t('editor.step2Title')}</h3>
				<p class="mt-1.5 max-w-[46ch] text-[15px] leading-relaxed text-ink/64">
					{i18n.t('editor.step2Text')}
				</p>
				<div class="mt-4">
					<a class="btn btn-secondary" href="https://gist.github.com/" target="_blank" rel="noreferrer">
						{i18n.t('editor.openGist')}
						<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
							<path d="M6 3.5h6.5V10M12.5 3.5 4 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</a>
				</div>
			</li>

			<li>
				<span class="font-mono text-sm text-ink/56 tabular-nums">03</span>
				<h3 class="mt-2 text-base font-medium">{i18n.t('editor.step3Title')}</h3>
				<p class="mt-1.5 max-w-[46ch] text-[15px] leading-relaxed text-ink/64">
					{i18n.t('editor.step3Text', { marker: MARKER })}
				</p>
				<p class="mt-4 text-sm text-ink/56">{i18n.t('editor.description')}</p>
				<pre class="code mt-2 font-mono whitespace-pre-wrap break-words">{description}</pre>
				<button type="button" class="btn btn-secondary mt-3" onclick={() => copy('desc')}>
					{copied === 'desc' ? i18n.t('viewer.copied') : i18n.t('editor.copyDescription')}
				</button>
				{#if copyFailed}
					<p class="mt-2 text-sm text-danger" role="alert">{i18n.t('viewer.copyFailed')}</p>
				{/if}
			</li>

			<li>
				<span class="font-mono text-sm text-ink/56 tabular-nums">04</span>
				<h3 class="mt-2 text-base font-medium">{i18n.t('editor.step4Title')}</h3>
				<p class="mt-1.5 max-w-[46ch] text-[15px] leading-relaxed text-ink/64">
					{i18n.t('editor.step4Text')}
				</p>
				<form class="mt-4 flex flex-col gap-2 sm:flex-row" onsubmit={checkGist} novalidate>
					<label for="gist-url" class="sr-only">{i18n.t('editor.checkLabel')}</label>
					<input
						id="gist-url"
						bind:value={gistUrl}
						type="text"
						inputmode="url"
						autocomplete="off"
						spellcheck="false"
						class="field min-w-0 sm:flex-1"
						placeholder={i18n.t('editor.checkPlaceholder')}
						aria-invalid={checkError ? 'true' : undefined}
						aria-describedby={checkError ? 'gist-url-error' : undefined}
						oninput={() => (checkError = '')}
					/>
					<button type="submit" class="btn btn-primary h-12 px-5">{i18n.t('editor.checkButton')}</button>
				</form>
				{#if checkError}
					<p id="gist-url-error" class="mt-2 text-sm text-danger" role="alert">{checkError}</p>
				{/if}
			</li>
		</ol>
	</section>
</div>
