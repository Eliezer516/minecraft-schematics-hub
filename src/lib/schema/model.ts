export const EXTENSION = '.mcsch';
export const MARKER = '#mcsch-schematic';

export interface SchematicMeta {
	name: string;
	author?: string;
	tags: string[];
	mc?: string;
}

export interface MaterialCount {
	block: string;
	count: number;
}

export interface Schematic {
	meta: SchematicMeta;
	/** symbol -> normalized block id (always includes "." -> "air") */
	palette: Record<string, string>;
	/** layers[y][z] is one row of X symbols, bottom layer first */
	layers: string[][];
	width: number;
	depth: number;
	height: number;
	materials: MaterialCount[];
}

export type ParseErrorCode =
	| 'frontmatter-unclosed'
	| 'frontmatter-line'
	| 'unknown-directive'
	| 'directive-syntax'
	| 'duplicate-palette'
	| 'palette-syntax'
	| 'palette-symbol'
	| 'palette-duplicate'
	| 'unexpected-line'
	| 'empty-layer'
	| 'row-width'
	| 'layer-height'
	| 'unknown-symbol'
	| 'no-layers';

export interface ParseError {
	line: number;
	code: ParseErrorCode;
	params?: Record<string, string | number>;
}

export type ParseResult = { ok: true; schematic: Schematic } | { ok: false; errors: ParseError[] };

/** "minecraft:oak_planks[facing=north]" -> "oak_planks[facing=north]" */
export function normalizeBlock(block: string): string {
	return block.trim().replace(/^minecraft:/i, '');
}

export function isAir(block: string): boolean {
	const id = normalizeBlock(block).split('[')[0];
	return id === 'air' || id === 'cave_air' || id === 'void_air';
}

export function prettyBlock(block: string): string {
	const id = normalizeBlock(block).split('[')[0];
	return id
		.split('_')
		.filter(Boolean)
		.map((word) => word[0].toUpperCase() + word.slice(1))
		.join(' ');
}
