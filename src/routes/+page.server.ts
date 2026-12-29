import { isDifficulty } from '#lib/schema/model.ts';
import { filterResults, searchGists, tagsOf, type SearchResult } from '#lib/server/gist.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const query = (url.searchParams.get('q') ?? '').trim().slice(0, 100);
	const requestedTag = (url.searchParams.get('tag') ?? '').trim().slice(0, 60);
	const rawDifficulty = url.searchParams.get('difficulty') ?? '';
	const difficulty = isDifficulty(rawDifficulty) ? rawDifficulty : '';
	try {
		const all = await searchGists(query);
		const tags = tagsOf(all);
		const tag = requestedTag
			? (tags.find((t) => t.toLowerCase() === requestedTag.toLowerCase()) ?? requestedTag.toLowerCase())
			: '';
		return {
			query,
			tag,
			difficulty,
			tags,
			total: all.length,
			results: filterResults(all, { tag, difficulty }),
			failed: false
		};
	} catch {
		return {
			query,
			tag: requestedTag,
			difficulty,
			tags: [] as string[],
			total: 0,
			results: [] as SearchResult[],
			failed: true
		};
	}
};
