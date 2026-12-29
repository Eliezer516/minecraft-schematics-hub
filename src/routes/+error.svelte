<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { useI18n } from '#lib/i18n/index.ts';

	const i18n = useI18n();
</script>

<svelte:head>
	<title>{page.status} — {i18n.t('errorPage.title')}</title>
</svelte:head>

<section class="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
	<p class="text-sm font-medium text-ink/56">{page.status}</p>
	<h1 class="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{i18n.t('errorPage.title')}</h1>
	<p class="mt-4 max-w-prose text-ink/64">{i18n.t('errorPage.text')}</p>
	<a href={resolve('/')} class="btn btn-primary mt-8">{i18n.t('errorPage.home')}</a>
</section>
