import { describe, expect, it } from 'vitest';
import casa from '../../../esquemas/casa-primera-noche.mcsch?raw';
import cottage from '../samples/cottage.mcsch?raw';
import starter from '../samples/starter.mcsch?raw';
import { resolveDifficulty } from './model.ts';
import { gistDescription, parseSchematic, schematicFileName } from './parse.ts';

const minimal = `---
name: Test Hut
tags: [#house, medieval]
---
@palette
s = minecraft:stone
x = air
@layer
s.s
sxs
`;

describe('parseSchematic', () => {
	it('parses the starter sample', () => {
		const result = parseSchematic(starter);
		expect(result.ok).toBe(true);
		if (!result.ok) return;
		const s = result.schematic;
		expect(s.meta).toEqual({
			name: 'Stone Platform',
			tags: ['starter'],
			difficulty: 'easy',
			mc: '1.21'
		});
		expect([s.width, s.depth, s.height]).toEqual([5, 5, 2]);
		expect(s.palette['.']).toBe('air');
		expect(s.layers[1][2]).toBe('.ooo.');
		expect(s.materials).toEqual([
			{ block: 'cobblestone', count: 16 },
			{ block: 'oak_planks', count: 9 }
		]);
	});

	it('parses the cottage example', () => {
		const result = parseSchematic(cottage);
		expect(result.ok).toBe(true);
		if (!result.ok) return;
		const s = result.schematic;
		expect(s.meta.difficulty).toBe('hard');
		expect([s.width, s.depth, s.height]).toEqual([9, 9, 9]);
		expect(s.materials.map((m) => [m.block, m.count])).toEqual([
			['spruce_planks', 165],
			['cobblestone', 108],
			['oak_planks', 48],
			['oak_log', 12],
			['glass', 7]
		]);
		expect(s.materials.reduce((sum, m) => sum + m.count, 0)).toBe(340);
		// Door opening on the front wall (z = 8), layer 2 (index 1), x = 4.
		expect(s.layers[1][8][4]).toBe('.');
		expect(s.layers[1][8][0]).toBe('l');
	});

	it('parses the first-night house sample', () => {
		const result = parseSchematic(casa);
		expect(result.ok).toBe(true);
		if (!result.ok) return;
		const s = result.schematic;
		expect(s.meta).toEqual({
			name: 'Casa primera noche',
			tags: ['supervivencia', 'primera-noche', 'casa'],
			mc: '1.21'
		});
		expect([s.width, s.depth, s.height]).toEqual([7, 7, 5]);
		expect(s.materials).toEqual([
			{ block: 'cobblestone', count: 151 },
			{ block: 'oak_log', count: 12 },
			{ block: 'glass', count: 5 },
			{ block: 'oak_door[facing=north,half=lower]', count: 1 },
			{ block: 'oak_door[facing=north,half=upper]', count: 1 },
			{ block: 'torch', count: 1 }
		]);
		// Door halves line up on the front wall and the torch sits inside at floor level.
		expect(s.layers[1][6][3]).toBe('d');
		expect(s.layers[2][6][3]).toBe('u');
		expect(s.layers[1][3][3]).toBe('t');
		expect(s.layers[2][0][3]).toBe('g');
		expect(s.layers[2][3][0]).toBe('g');
		expect(s.layers[2][3][6]).toBe('g');
	});

	it('reads difficulty in English or Spanish and estimates it from the block count when missing', () => {
		const difficultyOf = (value: string) => {
			const result = parseSchematic(`---\ndifficulty: ${value}\n---\n@layer\n.\n`);
			return result.ok ? result.schematic.meta.difficulty : 'parse failed';
		};
		expect(difficultyOf('Easy')).toBe('easy');
		expect(difficultyOf('fácil')).toBe('easy');
		expect(difficultyOf('MEDIA')).toBe('medium');
		expect(difficultyOf('difícil')).toBe('hard');
		expect(difficultyOf('imposible')).toBeUndefined();
		expect(resolveDifficulty(undefined, 25)).toBe('easy');
		expect(resolveDifficulty(undefined, 60)).toBe('easy');
		expect(resolveDifficulty(undefined, 171)).toBe('medium');
		expect(resolveDifficulty(undefined, 250)).toBe('medium');
		expect(resolveDifficulty(undefined, 340)).toBe('hard');
		expect(resolveDifficulty('easy', 340)).toBe('easy');
	});

	it('normalises block ids, strips state-less prefixes and treats declared air as air', () => {
		const result = parseSchematic(minimal);
		expect(result.ok).toBe(true);
		if (!result.ok) return;
		const s = result.schematic;
		expect(s.palette['s']).toBe('stone');
		expect(s.materials).toEqual([{ block: 'stone', count: 4 }]);
		expect(s.meta.tags).toEqual(['house', 'medieval']);
		expect(s.layers).toEqual([['s.s', 'sxs']]);
	});

	it('falls back to the given name and accepts // comments and blank lines', () => {
		const source = `// note\n@layer\n\n...\n...\n`;
		const result = parseSchematic(source, { fallbackName: 'Fallback' });
		expect(result.ok).toBe(true);
		if (!result.ok) return;
		expect(result.schematic.meta.name).toBe('Fallback');
		expect(result.schematic.layers).toEqual([['...', '...']]);
		expect(result.schematic.width).toBe(3);
		expect(result.schematic.materials).toEqual([]);
	});

	it('keeps block states in palette values', () => {
		const result = parseSchematic('@palette\nq = oak_stairs[facing=north]\n@layer\nq\n');
		expect(result.ok).toBe(true);
		if (!result.ok) return;
		expect(result.schematic.materials).toEqual([{ block: 'oak_stairs[facing=north]', count: 1 }]);
	});

	it('reports unknown symbols with their line', () => {
		const result = parseSchematic('@palette\ns = stone\n@layer\ns.s\nsxs\n');
		expect(result.ok).toBe(false);
		if (result.ok) return;
		expect(result.errors).toEqual([{ line: 5, code: 'unknown-symbol', params: { symbol: 'x' } }]);
	});

	it('reports rows of different width', () => {
		const result = parseSchematic('@layer\n...\n..\n');
		expect(result.ok).toBe(false);
		if (result.ok) return;
		expect(result.errors).toEqual([{ line: 3, code: 'row-width', params: { expected: 3, got: 2 } }]);
	});

	it('reports layers with different depth', () => {
		const result = parseSchematic('@layer\n..\n..\n@layer\n..\n');
		expect(result.ok).toBe(false);
		if (result.ok) return;
		expect(result.errors).toEqual([{ line: 4, code: 'layer-height', params: { expected: 2, got: 1 } }]);
	});

	it('reports palette mistakes', () => {
		const result = parseSchematic(
			'@palette\ns = stone\ns = dirt\n. = air\nab = sand\nnoequals\n@layer\ns\n'
		);
		expect(result.ok).toBe(false);
		if (result.ok) return;
		expect(result.errors.map((e) => [e.line, e.code])).toEqual([
			[3, 'palette-duplicate'],
			[4, 'palette-symbol'],
			[5, 'palette-symbol'],
			[6, 'palette-syntax']
		]);
	});

	it('reports structural mistakes', () => {
		expect(parseSchematic('sss\n')).toMatchObject({
			ok: false,
			errors: [{ line: 1, code: 'unexpected-line' }, { line: 1, code: 'no-layers' }]
		});
		expect(parseSchematic('@layer\n@layer\n.\n')).toMatchObject({
			ok: false,
			errors: [{ line: 1, code: 'empty-layer' }]
		});
		expect(parseSchematic('@palette\ns = stone\n@palette\n@layer\ns\n')).toMatchObject({
			ok: false,
			errors: [{ line: 3, code: 'duplicate-palette' }]
		});
		expect(parseSchematic('@layer extra\ns\n')).toMatchObject({
			ok: false,
			errors: [
				{ line: 1, code: 'directive-syntax' },
				{ line: 1, code: 'no-layers' },
				{ line: 2, code: 'unexpected-line' }
			]
		});
		expect(parseSchematic('@nope\n')).toMatchObject({
			ok: false,
			errors: [{ line: 1, code: 'unknown-directive', params: { directive: '@nope' } }, { line: 1, code: 'no-layers' }]
		});
	});

	it('reports frontmatter mistakes', () => {
		expect(parseSchematic('---\nname: X\n@layer\ns\n')).toMatchObject({
			ok: false,
			errors: [{ line: 1, code: 'frontmatter-unclosed' }]
		});
		const bad = parseSchematic('---\nname X\n---\n@layer\n.\n');
		expect(bad).toMatchObject({ ok: false, errors: [{ line: 2, code: 'frontmatter-line' }] });
	});
});

describe('gist helpers', () => {
	it('builds a tagged gist description and a slug file name', () => {
		const result = parseSchematic(cottage);
		if (!result.ok) throw new Error('sample should parse');
		expect(gistDescription(result.schematic)).toBe(
			'#mcsch-schematic #house #cottage #medieval — Oak Cottage'
		);
		expect(schematicFileName(result.schematic)).toBe('oak-cottage.mcsch');
		expect(schematicFileName({ ...result.schematic, meta: { name: 'Cabaña Ñandú', tags: [] } })).toBe(
			'cabana-nandu.mcsch'
		);
		expect(schematicFileName({ ...result.schematic, meta: { name: '???', tags: [] } })).toBe('schematic.mcsch');
	});
});
