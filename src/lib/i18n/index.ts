import { getContext, setContext } from 'svelte';
import en, { type Key } from './en';
import es from './es';

export type { Key };
export const LOCALES = ['en', 'es'] as const;
export type Locale = (typeof LOCALES)[number];

const DICTS: Record<Locale, Record<Key, string>> = { en, es };

export function isLocale(value: unknown): value is Locale {
	return value === 'en' || value === 'es';
}

export function translate(locale: Locale, key: Key, params?: Record<string, string | number>): string {
	let text = DICTS[locale][key] ?? en[key] ?? key;
	if (params) {
		for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value));
	}
	return text;
}

export function formatDate(locale: Locale, iso: string): string {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;
	return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export function formatNumber(locale: Locale, value: number): string {
	return new Intl.NumberFormat(locale).format(value);
}

export interface I18n {
	readonly locale: Locale;
	t(key: Key, params?: Record<string, string | number>): string;
}

const I18N_KEY = 'i18n';

export function useI18n(): I18n {
	return getContext<I18n>(I18N_KEY);
}

export function provideI18n(value: I18n): void {
	setContext(I18N_KEY, value);
}
