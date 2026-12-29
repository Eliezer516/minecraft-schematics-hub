import { describe, expect, it } from 'vitest';
import { gistIdFromInput } from './gist-url.ts';

const ID = 'a18885e1078e11a6edbf1092f49325ee';

describe('gistIdFromInput', () => {
	it('reads gist URLs with or without the owner and /raw suffixes', () => {
		expect(gistIdFromInput(`https://gist.github.com/neySe08/${ID}`)).toBe(ID);
		expect(gistIdFromInput(`https://gist.github.com/${ID}`)).toBe(ID);
		expect(gistIdFromInput(`gist.github.com/neySe08/${ID}/raw/abc/file.mcsch`)).toBe(ID);
		expect(gistIdFromInput(`  https://gist.github.com/neySe08/${ID}?file=x#comments  `)).toBe(ID);
	});

	it('accepts a bare id and legacy numeric ids', () => {
		expect(gistIdFromInput(ID.toUpperCase())).toBe(ID);
		expect(gistIdFromInput('https://gist.github.com/jiaweih/9378969')).toBe('9378969');
	});

	it('rejects everything else', () => {
		expect(gistIdFromInput('')).toBeNull();
		expect(gistIdFromInput('hello world')).toBeNull();
		expect(gistIdFromInput('https://example.com/neySe08/' + ID)).toBeNull();
		expect(gistIdFromInput('https://github.com/sveltejs/svelte')).toBeNull();
	});
});
