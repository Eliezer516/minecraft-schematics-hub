import { isLocale, type Locale } from '#lib/i18n/index.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ cookies, request }) => {
	const saved = cookies.get('locale');
	if (isLocale(saved)) return { locale: saved };

	const accepted = (request.headers.get('accept-language') ?? '')
		.split(',')
		.map((part) => {
			const [tag, quality] = part.trim().split(';q=');
			return { lang: tag.toLowerCase().split('-')[0], q: quality ? Number(quality) : 1 };
		})
		.filter((entry) => entry.lang && !Number.isNaN(entry.q))
		.sort((a, b) => b.q - a.q);
	const locale: Locale = accepted.map((entry) => entry.lang).find(isLocale) ?? 'en';
	return { locale };
};
