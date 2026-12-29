import {
	MARKER,
	isAir,
	normalizeBlock,
	parseDifficulty,
	type ParseError,
	type ParseResult,
	type Schematic,
	type SchematicMeta
} from './model';

interface Row {
	line: number;
	text: string;
}

interface Layer {
	line: number;
	rows: Row[];
}

const isComment = (line: string) => line.startsWith('#') || line.startsWith('//');

function parseFrontmatter(source: string): { fields: Record<string, string>; bodyStart: number; errors: ParseError[] } {
	const lines = source.split(/\r?\n/);
	const fields: Record<string, string> = {};
	const errors: ParseError[] = [];
	if (lines[0]?.trim() !== '---') return { fields, bodyStart: 0, errors };

	let end = -1;
	for (let i = 1; i < lines.length; i++) {
		if (lines[i].trim() === '---') {
			end = i;
			break;
		}
	}
	if (end === -1) {
		errors.push({ line: 1, code: 'frontmatter-unclosed' });
		return { fields, bodyStart: lines.length, errors };
	}

	for (let i = 1; i < end; i++) {
		const text = lines[i].trim();
		if (!text || isComment(text)) continue;
		const colon = text.indexOf(':');
		if (colon <= 0) {
			errors.push({ line: i + 1, code: 'frontmatter-line' });
			continue;
		}
		const key = text.slice(0, colon).trim().toLowerCase();
		let value = text.slice(colon + 1).trim();
		if (value.length >= 2 && /^(["']).*\1$/.test(value)) value = value.slice(1, -1);
		fields[key] = value;
	}
	return { fields, bodyStart: end + 1, errors };
}

function metaFrom(fields: Record<string, string>, fallbackName: string): SchematicMeta {
	const tagsRaw = fields.tags ?? '';
	const tags = tagsRaw
		.replace(/^\[|\]$/g, '')
		.split(/[,\s]+/)
		.map((tag) => tag.replace(/^#/, '').trim())
		.filter(Boolean);
	const meta: SchematicMeta = { name: fields.name || fallbackName, tags };
	if (fields.author) meta.author = fields.author;
	const difficulty = parseDifficulty(fields.difficulty);
	if (difficulty) meta.difficulty = difficulty;
	if (fields.mc) meta.mc = fields.mc;
	return meta;
}

export function parseSchematic(source: string, options: { fallbackName?: string } = {}): ParseResult {
	const { fields, bodyStart, errors } = parseFrontmatter(source);
	const lines = source.split(/\r?\n/);

	const palette: Record<string, string> = { '.': 'air' };
	const paletteLines = new Map<string, number>();
	const rawLayers: Layer[] = [];
	let paletteLine = -1;
	let section: 'none' | 'palette' | 'layer' = 'none';
	let currentLayer: Layer | null = null;
	let paletteSeen = false;

	const finishLayer = () => {
		if (currentLayer) rawLayers.push(currentLayer);
		currentLayer = null;
	};

	for (let i = bodyStart; i < lines.length; i++) {
		const lineNo = i + 1;
		const text = lines[i].trim();
		if (!text || isComment(text)) continue;

		if (text.startsWith('@')) {
			const [directive, ...rest] = text.split(/\s+/);
			if (rest.length > 0) {
				errors.push({ line: lineNo, code: 'directive-syntax', params: { directive } });
				continue;
			}
			if (directive === '@palette') {
				if (paletteSeen) errors.push({ line: lineNo, code: 'duplicate-palette' });
				paletteSeen = true;
				paletteLine = lineNo;
				finishLayer();
				section = 'palette';
			} else if (directive === '@layer') {
				finishLayer();
				currentLayer = { line: lineNo, rows: [] };
				section = 'layer';
			} else {
				errors.push({ line: lineNo, code: 'unknown-directive', params: { directive } });
				section = 'none';
				finishLayer();
			}
			continue;
		}

		if (section === 'palette') {
			const eq = text.indexOf('=');
			if (eq === -1) {
				errors.push({ line: lineNo, code: 'palette-syntax' });
				continue;
			}
			const sym = text.slice(0, eq).trim();
			const block = text.slice(eq + 1).trim();
			if (!block) {
				errors.push({ line: lineNo, code: 'palette-syntax' });
				continue;
			}
			if (sym.length !== 1 || sym === '.' || /\s/.test(sym)) {
				errors.push({ line: lineNo, code: 'palette-symbol', params: { symbol: sym } });
				continue;
			}
			if (palette[sym] !== undefined) {
				errors.push({ line: lineNo, code: 'palette-duplicate', params: { symbol: sym } });
				continue;
			}
			palette[sym] = normalizeBlock(block);
			paletteLines.set(sym, lineNo);
		} else if (section === 'layer' && currentLayer) {
			currentLayer.rows.push({ line: lineNo, text });
		} else {
			errors.push({ line: lineNo, code: 'unexpected-line' });
		}
	}
	finishLayer();

	if (rawLayers.length === 0 && !errors.some((error) => error.code === 'frontmatter-unclosed')) {
		errors.push({ line: paletteLine > 0 ? paletteLine : 1, code: 'no-layers' });
	}

	let width = 0;
	let depth = 0;
	let measured = false;
	const layers: string[][] = [];

	for (const layer of rawLayers) {
		if (layer.rows.length === 0) {
			errors.push({ line: layer.line, code: 'empty-layer' });
			continue;
		}
		if (!measured) {
			width = layer.rows[0].text.length;
			depth = layer.rows.length;
			measured = true;
		}
		if (layer.rows.length !== depth) {
			errors.push({
				line: layer.line,
				code: 'layer-height',
				params: { expected: depth, got: layer.rows.length }
			});
		}
		const grid: string[] = [];
		for (const row of layer.rows) {
			if (row.text.length !== width) {
				errors.push({
					line: row.line,
					code: 'row-width',
					params: { expected: width, got: row.text.length }
				});
			}
			const unknown = [...row.text].find((ch) => palette[ch] === undefined);
			if (unknown !== undefined) {
				errors.push({ line: row.line, code: 'unknown-symbol', params: { symbol: unknown } });
			}
			grid.push(row.text);
		}
		layers.push(grid);
	}

	if (errors.length > 0) {
		return { ok: false, errors: errors.sort((a, b) => a.line - b.line) };
	}

	const counts = new Map<string, number>();
	for (const layer of layers) {
		for (const row of layer) {
			for (const ch of row) {
				const block = palette[ch];
				if (isAir(block)) continue;
				counts.set(block, (counts.get(block) ?? 0) + 1);
			}
		}
	}
	const materials = [...counts.entries()]
		.map(([block, count]) => ({ block, count }))
		.sort((a, b) => b.count - a.count || a.block.localeCompare(b.block));

	const schematic: Schematic = {
		meta: metaFrom(fields, options.fallbackName ?? 'Untitled schematic'),
		palette,
		layers,
		width,
		depth,
		height: layers.length,
		materials
	};
	return { ok: true, schematic };
}

/** Suggested gist description containing the discovery marker. */
export function gistDescription(schematic: Schematic): string {
	const tags = schematic.meta.tags.map((tag) => `#${tag.replace(/^#/, '')}`).join(' ');
	return `${MARKER}${tags ? ` ${tags}` : ''} — ${schematic.meta.name}`;
}

/** Slugs safe file names derived from the schematic name. */
export function schematicFileName(schematic: Schematic): string {
	const slug = schematic.meta.name
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
	return `${slug || 'schematic'}.mcsch`;
}
