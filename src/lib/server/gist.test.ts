import { afterEach, describe, expect, it } from 'vitest';
import starter from '../samples/starter.mcsch?raw';
import type { Difficulty } from '../schema/model.ts';
import {
	clearGistCache,
	extractGistIds,
	filterResults,
	hasDiscoveryTag,
	loadGistView,
	searchGists,
	tagsOf,
	type SearchResult
} from './gist.ts';

const A = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const B = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
const C = 'cccccccccccccccccccccccccccccccccccccccc';

function json(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'content-type': 'application/json' }
	});
}

function gist(
	id: string,
	description: string,
	files: Record<string, { content?: string; truncated?: boolean; raw_url?: string }>
) {
	return {
		id,
		description,
		html_url: `https://gist.github.com/octocat/${id}`,
		updated_at: '2026-01-02T03:04:05Z',
		owner: { login: 'octocat' },
		files: Object.fromEntries(
			Object.entries(files).map(([filename, file]) => [filename, { filename, ...file }])
		)
	};
}

function searchHtml(ids: string[]) {
	return `<div class="gist-snippet"><a href="/octocat/${ids[0]}">x</a></div>` +
		ids.slice(1).map((id) => `<a href="/octocat/${id}/raw">y</a>`).join('') +
		'<a href="/octocat">not a gist</a>';
}

afterEach(() => clearGistCache());

describe('extractGistIds', () => {
	it('pulls gist ids from search result links, once each and in order', () => {
		expect(extractGistIds(searchHtml([A, B, A]))).toEqual([A, B]);
		expect(extractGistIds('<a href="https://gist.github.com/octocat/' + C + '">')).toEqual([]);
		expect(extractGistIds('')).toEqual([]);
	});
});

describe('hasDiscoveryTag', () => {
	it('matches the marker case-insensitively anywhere in the description', () => {
		expect(hasDiscoveryTag('House #MCSCH-SCHEMATIC')).toBe(true);
		expect(hasDiscoveryTag('#mcsch house')).toBe(false);
		expect(hasDiscoveryTag(null)).toBe(false);
	});
});

describe('searchGists', () => {
	it('builds the tagged query, verifies every candidate and keeps only valid schematics', async () => {
		const calls: string[] = [];
		const fetchFn = (async (input: RequestInfo | URL) => {
			const url = String(input);
			calls.push(url);
			if (url.startsWith('https://gist.github.com/search')) return new Response(searchHtml([A, B, C]));
			if (url === `https://api.github.com/gists/${A}`) {
				return json(gist(A, '#mcsch-schematic #starter — Stone', { 'stone.mcsch': { content: starter } }));
			}
			if (url === `https://api.github.com/gists/${B}`) {
				// Right shape and file, but no discovery tag.
				return json(gist(B, 'untagged', { 'stone.mcsch': { content: starter } }));
			}
			if (url === `https://api.github.com/gists/${C}`) {
				return json(gist(C, '#mcsch-schematic broken', { 'broken.mcsch': { content: '@layer\nxx\n' } }));
			}
			return json({ message: 'Not Found' }, 404);
		}) as typeof fetch;

		const results = await searchGists('house medieval', fetchFn);

		expect(calls[0]).toBe(
			'https://gist.github.com/search?q=' +
				encodeURIComponent('#mcsch-schematic filename:*.mcsch house medieval')
		);
		expect(calls.slice(1).sort()).toEqual([
			`https://api.github.com/gists/${A}`,
			`https://api.github.com/gists/${B}`,
			`https://api.github.com/gists/${C}`
		]);
		expect(results).toHaveLength(1);
		expect(results[0]).toMatchObject({
			id: A,
			owner: 'octocat',
			meta: { name: 'Stone Platform' },
			width: 5,
			depth: 5,
			height: 2,
			blockCount: 25,
			difficulty: 'easy'
		});
		// Thumbnail prefers the layer that carries the most blocks.
		expect(results[0].thumb?.rows).toEqual(['sssss', 's...s', 's...s', 's...s', 'sssss']);
	});

	it('adds a text term when browsing without a query, caches results and reports upstream failures', async () => {
		let searchCalls = 0;
		const searchUrls: string[] = [];
		const fetchFn = (async (input: RequestInfo | URL) => {
			const url = String(input);
			if (url.startsWith('https://gist.github.com/search')) {
				searchCalls++;
				searchUrls.push(url);
				return new Response(searchHtml([A]));
			}
			return json(gist(A, '#mcsch-schematic', { 'a.mcsch': { content: starter } }));
		}) as typeof fetch;

		const first = await searchGists('', fetchFn);
		const second = await searchGists('  ', fetchFn);
		expect(second).toBe(first);
		expect(searchCalls).toBe(1);
		expect(searchUrls).toEqual([
			'https://gist.github.com/search?q=' +
				encodeURIComponent('#mcsch-schematic filename:*.mcsch schematic')
		]);

		const failing = (async () => new Response('nope', { status: 503 })) as typeof fetch;
		await expect(searchGists('other', failing)).rejects.toThrow('503');
	});

	it('skips candidates that disappear (404) instead of failing the search', async () => {
		const fetchFn = (async (input: RequestInfo | URL) =>
			String(input).startsWith('https://gist.github.com/search')
				? new Response(searchHtml([A]))
				: json({ message: 'Not Found' }, 404)) as typeof fetch;

		await expect(searchGists('', fetchFn)).resolves.toEqual([]);
	});
});

describe('filterResults and tagsOf', () => {
	const result = (id: string, tags: string[], difficulty: Difficulty): SearchResult => ({
		id,
		owner: 'octocat',
		description: '',
		htmlUrl: `https://gist.github.com/octocat/${id}`,
		updatedAt: '',
		meta: { name: id, tags },
		width: 1,
		depth: 1,
		height: 1,
		blockCount: 0,
		difficulty,
		thumb: null
	});
	const all = [
		result(A, ['casa', 'supervivencia'], 'medium'),
		result(B, ['Casa', 'medieval'], 'hard'),
		result(C, ['starter'], 'easy')
	];

	it('offers the preset tags first and appends other unique tags sorted', () => {
		expect(tagsOf(all)).toEqual([
			'casa',
			'granja',
			'redstone',
			'medieval',
			'starter',
			'supervivencia'
		]);
		expect(tagsOf([])).toEqual(['casa', 'granja', 'redstone']);
	});

	it('filters by tag ignoring case and by difficulty, alone or combined', () => {
		expect(filterResults(all, {})).toEqual(all);
		expect(filterResults(all, { tag: 'casa' }).map((r) => r.id)).toEqual([A, B]);
		expect(filterResults(all, { tag: 'CASA', difficulty: 'hard' }).map((r) => r.id)).toEqual([B]);
		expect(filterResults(all, { difficulty: 'easy' }).map((r) => r.id)).toEqual([C]);
		expect(filterResults(all, { tag: 'starter', difficulty: 'hard' })).toEqual([]);
	});
});

describe('loadGistView', () => {
	it('loads the .mcsch file, parses it and verifies tag and filename', async () => {
		const fetchFn = (async () =>
			json(
				gist(A, '#mcsch-schematic #starter', {
					'README.md': { content: 'notes' },
					'stone.mcsch': { content: starter }
				})
			)) as typeof fetch;

		const view = await loadGistView(A.toUpperCase(), fetchFn);
		expect(view.checks).toEqual({ tag: true, filename: true });
		expect(view.filename).toBe('stone.mcsch');
		expect('files' in (view.gist ?? {})).toBe(false);
		expect(view.parsed?.ok).toBe(true);
		expect(view.source).toContain('@layer');
	});

	it('falls back to the first file and flags the missing requirements', async () => {
		const fetchFn = (async () =>
			json(gist(A, 'no tag here', { 'stone.txt': { content: starter } }))) as typeof fetch;

		const view = await loadGistView(A, fetchFn);
		expect(view.checks).toEqual({ tag: false, filename: false });
		expect(view.filename).toBe('stone.txt');
		expect(view.parsed?.ok).toBe(true);
	});

	it('fetches raw content for truncated files and handles a gist with no files', async () => {
		const fetchFn = (async (input: RequestInfo | URL) => {
			const url = String(input);
			if (url === 'https://gist.githubusercontent.com/raw/stone.mcsch') {
				return new Response(starter);
			}
			if (url === `https://api.github.com/gists/${A}`) {
				return json(
					gist(A, '#mcsch-schematic', {
						'stone.mcsch': { content: '', truncated: true, raw_url: 'https://gist.githubusercontent.com/raw/stone.mcsch' }
					})
				);
			}
			return json(gist(B, '#mcsch-schematic', {}));
		}) as typeof fetch;

		const truncated = await loadGistView(A, fetchFn);
		expect(truncated.parsed?.ok).toBe(true);
		expect(truncated.source).toBe(starter);

		const empty = await loadGistView(B, fetchFn);
		expect(empty).toMatchObject({
			filename: null,
			source: null,
			parsed: null,
			checks: { tag: true, filename: false }
		});
	});

	it('returns an empty view for invalid or missing gists', async () => {
		let calls = 0;
		const fetchFn = (async () => {
			calls++;
			return json({ message: 'Not Found' }, 404);
		}) as typeof fetch;

		expect(await loadGistView('not-an-id', fetchFn)).toMatchObject({ gist: null, parsed: null });
		expect(calls).toBe(0);

		expect(await loadGistView(A, fetchFn)).toMatchObject({ gist: null, parsed: null });
		expect(calls).toBe(1);
	});
});
