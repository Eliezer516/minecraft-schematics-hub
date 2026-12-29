export const GIST_ID_PATTERN = /^(?:[0-9a-f]{20,64}|\d{5,})$/i;

export function isGistId(value: string): boolean {
	return GIST_ID_PATTERN.test(value);
}

/** Accepts a gist URL (with or without user name, /raw suffixes, query) or a bare gist id. */
export function gistIdFromInput(input: string): string | null {
	const raw = input.trim();
	if (isGistId(raw)) return raw.toLowerCase();
	if (!raw) return null;
	try {
		const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
		if (!/(^|\.)github\.com$/i.test(url.hostname)) return null;
		for (const segment of url.pathname.split('/').filter(Boolean).reverse()) {
			if (isGistId(segment)) return segment.toLowerCase();
		}
	} catch {
		// not a URL; fall through
	}
	return null;
}
