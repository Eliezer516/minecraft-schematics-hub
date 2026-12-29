import { loadGistView, type GistView } from '#lib/server/gist.ts';
import type { PageServerLoad } from './$types';

const emptyView: GistView = {
	gist: null,
	filename: null,
	source: null,
	parsed: null,
	checks: { tag: false, filename: false }
};

export const load: PageServerLoad = async ({ params }) => {
	try {
		return { view: await loadGistView(params.id) };
	} catch {
		return { view: emptyView };
	}
};
