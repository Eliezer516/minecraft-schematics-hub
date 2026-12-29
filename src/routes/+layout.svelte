<script lang="ts">
	import '@fontsource-variable/inter';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { LOCALES, provideI18n, translate, type Locale } from '#lib/i18n/index.ts';
	import { MARKER } from '#lib/schema/model.ts';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	const t = $derived(
		(key: Parameters<typeof translate>[1], params?: Record<string, string | number>) =>
			translate(data.locale, key, params)
	);
	provideI18n({
		get locale() {
			return data.locale;
		},
		get t() {
			return t;
		}
	});

	let switching = $state(false);

	async function switchLocale(locale: Locale) {
		if (locale === data.locale || switching) return;
		switching = true;
		document.cookie = `locale=${locale}; path=/; max-age=31536000; samesite=lax`;
		await invalidateAll();
		switching = false;
	}

	$effect(() => {
		document.documentElement.lang = data.locale;
	});

	const path = $derived(page.url.pathname);
	const links = $derived([
		{ href: resolve('/'), label: t('nav.search'), active: path === '/' || path.startsWith('/gist') },
		{ href: resolve('/nuevo'), label: t('nav.new'), active: path.startsWith('/nuevo') },
		{
			href: resolve('/formato'),
			label: t('nav.format'),
			active: path.startsWith('/formato') || path.startsWith('/example')
		}
	]);
	const localeNames: Record<Locale, string> = { en: 'English', es: 'Español' };
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="flex min-h-screen flex-col">
	<a
		href="#main"
		class="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-white"
	>
		{t('nav.skip')}
	</a>

	<header class="border-b border-ink/10">
		<div class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 sm:h-16 sm:flex-nowrap sm:gap-x-6 sm:px-6 sm:py-0">
			<a
				href={resolve('/')}
				class="order-1 flex items-baseline gap-1.5 text-[17px] font-semibold tracking-tight"
				aria-label={t('nav.home')}
			>
				mcsch<span class="font-normal text-ink/56">hub</span>
			</a>

			<nav class="order-3 flex w-full items-center gap-1 sm:order-2 sm:ml-2 sm:w-auto" aria-label="Main">
				{#each links as link (link.href)}
					<a
						href={link.href}
						aria-current={link.active ? 'page' : undefined}
						class="rounded-lg px-3 py-2 text-sm font-medium transition-colors {link.active
							? 'bg-ink/[0.08] text-ink'
							: 'text-ink/64 hover:bg-ink/5 hover:text-ink'}"
					>
						{link.label}
					</a>
				{/each}
			</nav>

			<div class="order-2 ml-auto flex items-center gap-1 rounded-lg border border-ink/10 p-0.5 sm:order-3" role="group" aria-label={t('nav.language')}>
				{#each LOCALES as code (code)}
					<button
						type="button"
						class="h-7 cursor-pointer rounded-md px-2 text-xs font-medium transition-colors {code === data.locale
							? 'bg-ink text-white'
							: 'text-ink/64 hover:bg-ink/5 hover:text-ink'}"
						aria-pressed={code === data.locale}
						aria-label={localeNames[code]}
						disabled={switching}
						onclick={() => switchLocale(code)}
					>
						{code.toUpperCase()}
					</button>
				{/each}
			</div>
		</div>
	</header>

	<main id="main" tabindex="-1" class="flex-1">
		{@render children()}
	</main>

	<footer class="mt-20 border-t border-ink/10 sm:mt-28">
		<div class="mx-auto max-w-6xl px-5 py-7 text-sm text-ink/56 sm:px-6">
			{t('footer.note', { marker: MARKER })}
		</div>
	</footer>
</div>
