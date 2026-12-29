import {
	EXTENSION,
	MARKER,
	PRESET_TAGS,
	resolveDifficulty,
	type Difficulty,
	type ParseResult,
	type SchematicMeta
} from '../schema/model';
import { parseSchematic } from '../schema/parse';
import { isGistId } from '../gist-url';

export interface GistFile {
	filename: string;
	content: string;
}

export interface GistInfo {
	id: string;
	description: string;
	owner: string | null;
	htmlUrl: string;
	updatedAt: string;
	files: GistFile[];
}

export interface Thumbnail {
	rows: string[];
	palette: Record<string, string>;
}

export interface SearchResult {
	id: string;
	owner: string | null;
	description: string;
	htmlUrl: string;
	updatedAt: string;
	meta: SchematicMeta;
	width: number;
	depth: number;
	height: number;
	blockCount: number;
	difficulty: Difficulty;
	thumb: Thumbnail | null;
}

export interface GistView {
	gist: Omit<GistInfo, 'files'> | null;
	filename: string | null;
	source: string | null;
	parsed: ParseResult | null;
	checks: { tag: boolean; filename: boolean };
}

type Fetch = typeof fetch;

const USER_AGENT = 'mcsch-hub';
// Gist search returns nothing when the query is only the hashtag plus qualifiers, so browsing
// without a user term adds a word every tagged gist has in its description.
const BROWSE_TERM = 'schematic';
const SEARCH_TTL = 3 * 60_000;
const GIST_TTL = 10 * 60_000;
const MAX_RESULTS = 24;

const cache = new Map<string, { expires: number; value: unknown }>();

async function cached<T>(key: string, ttl: number, load: () => Promise<T>): Promise<T> {
	const hit = cache.get(key);
	if (hit && hit.expires > Date.now()) return hit.value as T;
	const value = await load();
	cache.set(key, { expires: Date.now() + ttl, value });
	if (cache.size > 300) {
		const now = Date.now();
		for (const [k, entry] of cache) if (entry.expires <= now) cache.delete(k);
	}
	return value;
}

export function clearGistCache(): void {
	cache.clear();
}

export function hasDiscoveryTag(description: string | null | undefined): boolean {
	return (description ?? '').toLowerCase().includes(MARKER);
}

/** Gist ids in the order they appear in the search result page. */
export function extractGistIds(html: string): string[] {
	const ids = new Set<string>();
	for (const match of html.matchAll(/href="(\/[^"]+)"/g)) {
		const segments = match[1].split(/[/?#]/).filter(Boolean);
		const candidate = segments.length >= 2 ? segments[1] : segments[0];
		if (candidate && isGistId(candidate)) ids.add(candidate.toLowerCase());
	}
	return [...ids];
}

async function fetchGist(id: string, fetchFn: Fetch): Promise<GistInfo | null> {
	if (!isGistId(id)) return null;
	const res = await fetchFn(`https://api.github.com/gists/${id}`, {
		headers: {
			Accept: 'application/vnd.github+json',
			'User-Agent': USER_AGENT
		},
		signal: AbortSignal.timeout(10_000)
	});
	if (res.status === 404) return null;
	if (!res.ok) throw new Error(`GitHub answered ${res.status} for gist ${id}`);
	const data = (await res.json()) as {
		id: string;
		description: string | null;
		html_url: string;
		updated_at: string;
		owner?: { login?: string } | null;
		files: Record<string, { filename: string; content?: string; truncated?: boolean; raw_url?: string }>;
	};
	const files: GistFile[] = [];
	for (const file of Object.values(data.files ?? {})) {
		let content = file.content ?? '';
		if (file.truncated || !file.content) {
			if (!file.raw_url) continue;
			const raw = await fetchFn(file.raw_url, { signal: AbortSignal.timeout(10_000) });
			if (!raw.ok) continue;
			content = await raw.text();
		}
		files.push({ filename: file.filename, content });
	}
	return {
		id: data.id || id,
		description: data.description ?? '',
		owner: data.owner?.login ?? null,
		htmlUrl: data.html_url || `https://gist.github.com/${id}`,
		updatedAt: data.updated_at ?? '',
		files
	};
}

export function getGist(id: string, fetchFn: Fetch = fetch): Promise<GistInfo | null> {
	return cached(`gist:${id.toLowerCase()}`, GIST_TTL, () => fetchGist(id.toLowerCase(), fetchFn));
}

function pickFile(files: GistFile[]): { file: GistFile | null; filenameOk: boolean } {
	const ok = files.find((file) => file.filename.toLowerCase().endsWith(EXTENSION));
	if (ok) return { file: ok, filenameOk: true };
	return { file: files[0] ?? null, filenameOk: false };
}

function thumbnailFor(schematic: Extract<ParseResult, { ok: true }>['schematic']): Thumbnail | null {
	let best: { index: number; score: number } | null = null;
	for (const [index, layer] of schematic.layers.entries()) {
		let solid = 0;
		let air = 0;
		for (const row of layer) {
			for (const ch of row) {
				if (schematic.palette[ch] === 'air') air++;
				else solid++;
			}
		}
		// Prefer a layer that shows the shape (both blocks and air) and carries the most blocks.
		const score = solid - (air === 0 ? schematic.width * schematic.depth : 0);
		if (solid > 0 && (!best || score > best.score)) best = { index, score };
	}
	if (!best) return null;
	return { rows: schematic.layers[best.index], palette: schematic.palette };
}

async function searchResultFor(id: string, fetchFn: Fetch): Promise<SearchResult | null> {
	const gist = await getGist(id, fetchFn);
	if (!gist || !hasDiscoveryTag(gist.description)) return null;
	const { file } = pickFile(gist.files);
	if (!file) return null;
	const parsed = parseSchematic(file.content, {
		fallbackName: file.filename.replace(/\.mcsch$/i, '')
	});
	if (!parsed.ok) return null;
	const s = parsed.schematic;
	const blockCount = s.materials.reduce((sum, material) => sum + material.count, 0);
	return {
		id: gist.id,
		owner: gist.owner,
		description: gist.description,
		htmlUrl: gist.htmlUrl,
		updatedAt: gist.updatedAt,
		meta: s.meta,
		width: s.width,
		depth: s.depth,
		height: s.height,
		blockCount,
		difficulty: resolveDifficulty(s.meta.difficulty, blockCount),
		thumb: thumbnailFor(s)
	};
}

export function tagsOf(results: SearchResult[]): string[] {
	const presets = new Set<string>(PRESET_TAGS);
	const seen = new Map<string, string>();
	for (const result of results) {
		for (const tag of result.meta.tags) {
			const key = tag.toLowerCase();
			if (!presets.has(key) && !seen.has(key)) seen.set(key, tag);
		}
	}
	return [...PRESET_TAGS, ...[...seen.values()].sort((a, b) => a.localeCompare(b))];
}

export function filterResults(
	results: SearchResult[],
	filters: { tag?: string; difficulty?: Difficulty | '' }
): SearchResult[] {
	const tag = filters.tag?.trim().toLowerCase() ?? '';
	return results.filter(
		(result) =>
			(!tag || result.meta.tags.some((t) => t.toLowerCase() === tag)) &&
			(!filters.difficulty || result.difficulty === filters.difficulty)
	);
}

export async function searchGists(query: string, fetchFn: Fetch = fetch): Promise<SearchResult[]> {
	const q = `${MARKER} filename:*${EXTENSION} ${query.trim() || BROWSE_TERM}`.replace(/\s+/g, ' ').trim();
	return cached(`search:${q}`, SEARCH_TTL, async () => {
		const res = await fetchFn(`https://gist.github.com/search?q=${encodeURIComponent(q)}`, {
			headers: { Accept: 'text/html', 'User-Agent': USER_AGENT },
			signal: AbortSignal.timeout(10_000)
		});
		if (!res.ok) throw new Error(`Gist search answered ${res.status}`);
		const ids = extractGistIds(await res.text()).slice(0, MAX_RESULTS);
		const settled = await Promise.allSettled(ids.map((id) => searchResultFor(id, fetchFn)));
		return settled
			.map((item) => (item.status === 'fulfilled' ? item.value : null))
			.filter((item): item is SearchResult => item !== null);
	});
}

export async function loadGistView(id: string, fetchFn: Fetch = fetch): Promise<GistView> {
	const gist = isGistId(id) ? await getGist(id, fetchFn) : null;
	if (!gist) {
		return { gist: null, filename: null, source: null, parsed: null, checks: { tag: false, filename: false } };
	}
	const { file, filenameOk } = pickFile(gist.files);
	const { files: _files, ...summary } = gist;
	if (!file) {
		return { gist: summary, filename: null, source: null, parsed: null, checks: { tag: hasDiscoveryTag(gist.description), filename: false } };
	}
	const parsed = parseSchematic(file.content, { fallbackName: file.filename.replace(/\.mcsch$/i, '') });
	return {
		gist: summary,
		filename: file.filename,
		source: file.content,
		parsed,
		checks: { tag: hasDiscoveryTag(gist.description), filename: filenameOk }
	};
}
