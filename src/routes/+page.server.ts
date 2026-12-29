import { searchGists, type SearchResult } from '#lib/server/gist.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	if (!url.searchParams.has('q')) {
		return { searched: false, query: '', results: [] as SearchResult[], failed: false };
	}
	const query = (url.searchParams.get('q') ?? '').trim().slice(0, 100);
	try {
		return { searched: true, query, results: await searchGists(query), failed: false };
	} catch {
		return { searched: true, query, results: [] as SearchResult[], failed: true };
	}
};
