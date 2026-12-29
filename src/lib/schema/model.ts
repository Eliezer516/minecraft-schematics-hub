export const EXTENSION = '.mcsch';
export const MARKER = '#mcsch-schematic';
/** Tags always offered as filters, in this order; other tags found in schematics come after. */
export const PRESET_TAGS = ['casa', 'granja', 'redstone'] as const;

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

const DIFFICULTY_ALIASES: Record<string, Difficulty> = {
	easy: 'easy',
	facil: 'easy',
	baja: 'easy',
	bajo: 'easy',
	medium: 'medium',
	media: 'medium',
	medio: 'medium',
	normal: 'medium',
	hard: 'hard',
	dificil: 'hard',
	alta: 'hard',
	alto: 'hard'
};

export function parseDifficulty(value: string | undefined): Difficulty | undefined {
	if (!value) return undefined;
	const key = value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
	return DIFFICULTY_ALIASES[key];
}

export function isDifficulty(value: unknown): value is Difficulty {
	return typeof value === 'string' && (DIFFICULTIES as readonly string[]).includes(value);
}

/** Declared difficulty, or an estimate from the block count so every schematic can be filtered. */
export function resolveDifficulty(declared: Difficulty | undefined, blockCount: number): Difficulty {
	if (declared) return declared;
	if (blockCount <= 60) return 'easy';
	if (blockCount <= 250) return 'medium';
	return 'hard';
}

export interface SchematicMeta {
	name: string;
	author?: string;
	tags: string[];
	difficulty?: Difficulty;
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
