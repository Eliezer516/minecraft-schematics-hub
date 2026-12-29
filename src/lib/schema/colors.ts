import { normalizeBlock } from './model';

// Flat colours for the most common blocks; everything else gets a stable colour derived from its name.
const COLORS: Record<string, string> = {
	stone: '#8c8c8c',
	cobblestone: '#7a7a7a',
	mossy_cobblestone: '#6a7a5e',
	smooth_stone: '#9e9e9e',
	stone_bricks: '#7e7e7e',
	mossy_stone_bricks: '#6b7a61',
	deepslate: '#4d4d52',
	cobbled_deepslate: '#4a4a4f',
	deepslate_bricks: '#45454a',
	polished_andesite: '#9a9d9f',
	andesite: '#888b8d',
	diorite: '#bfbfbf',
	granite: '#9a6b5b',
	gravel: '#857f7d',
	dirt: '#8a5d3b',
	coarse_dirt: '#7a5435',
	grass_block: '#6aa84f',
	sand: '#dbcf9a',
	sandstone: '#d8c98c',
	red_sand: '#b85f2e',
	clay: '#a0a7b4',
	terracotta: '#9a5b42',
	bricks: '#96513f',
	mud_bricks: '#6b5145',
	oak_planks: '#b8945f',
	oak_log: '#6b5131',
	oak_leaves: '#4f7a2a',
	spruce_planks: '#7a5a35',
	spruce_log: '#4a3520',
	birch_planks: '#c9b777',
	birch_log: '#d7d2c4',
	jungle_planks: '#b18a5d',
	acacia_planks: '#b5613a',
	dark_oak_planks: '#4c331c',
	dark_oak_log: '#3b2a19',
	mangrove_planks: '#7a3b36',
	cherry_planks: '#e2b3b0',
	bamboo_planks: '#c9a94e',
	crimson_planks: '#7b344b',
	warped_planks: '#2f6a66',
	bookshelf: '#9a7c52',
	glass: '#cfe6ee',
	white_wool: '#e9ecec',
	light_gray_wool: '#a8adb0',
	gray_wool: '#63686b',
	black_wool: '#25282a',
	red_wool: '#a3352d',
	orange_wool: '#d0762e',
	yellow_wool: '#d9b23a',
	lime_wool: '#6aa83d',
	green_wool: '#4c6b2f',
	cyan_wool: '#34868f',
	light_blue_wool: '#6ba8cf',
	blue_wool: '#33448f',
	purple_wool: '#6b3a8f',
	magenta_wool: '#a83a8f',
	pink_wool: '#d0829a',
	brown_wool: '#6b4a2e',
	white_concrete: '#cfd5d6',
	black_concrete: '#2a2c30',
	gray_concrete: '#4a4d52',
	red_concrete: '#a32626',
	blue_concrete: '#34379a',
	yellow_concrete: '#e8c02a',
	green_concrete: '#495f2b',
	lime_concrete: '#5ea51e',
	cyan_concrete: '#157788',
	light_blue_concrete: '#2489c5',
	orange_concrete: '#e06101',
	purple_concrete: '#641f9c',
	magenta_concrete: '#bd2c9e',
	pink_concrete: '#d5658b',
	brown_concrete: '#603c20',
	iron_block: '#d8d8d8',
	gold_block: '#f0c93a',
	diamond_block: '#62e6dc',
	emerald_block: '#4ad07a',
	lapis_block: '#2a4ba0',
	redstone_block: '#a8190d',
	coal_block: '#1b1b1b',
	quartz_block: '#e8e3da',
	obsidian: '#1b1226',
	netherrack: '#6e2f31',
	glowstone: '#d9a75a',
	sea_lantern: '#a9d5cd',
	prismarine: '#5e9e8e',
	snow_block: '#f3f5f5',
	ice: '#a9c7ea',
	packed_ice: '#8fb4de',
	hay_block: '#c9a83a',
	pumpkin: '#c47a1e',
	melon: '#6f9e3a',
	crafting_table: '#a67c4a',
	furnace: '#77736f',
	chest: '#a9773f',
	lantern: '#d99a3a',
	torch: '#d9b23a',
	water: '#3f76e4',
	lava: '#d45b1a'
};

const SUFFIXES = [
	'_wall_hanging_sign',
	'_hanging_sign',
	'_pressure_plate',
	'_fence_gate',
	'_stained_glass_pane',
	'_stained_glass',
	'_glass_pane',
	'_trapdoor',
	'_stairs',
	'_button',
	'_slab',
	'_door',
	'_sign',
	'_fence',
	'_wall',
	'_pane',
	'_carpet',
	'_planks',
	'_log',
	'_wood',
	'_leaves',
	'_sapling'
];

function lookup(id: string): string | null {
	if (COLORS[id]) return COLORS[id];
	for (const suffix of SUFFIXES) {
		if (!id.endsWith(suffix)) continue;
		const base = id.slice(0, -suffix.length);
		if (!base) break;
		const hit = COLORS[base] ?? COLORS[`${base}_planks`] ?? COLORS[`${base}_log`] ?? COLORS[`${base}_wool`];
		if (hit) return hit;
	}
	return null;
}

function fallback(id: string): string {
	let hash = 0;
	for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
	const hue = Math.abs(hash) % 360;
	const sat = 0.34;
	const light = 0.6;
	const k = (n: number) => (n + hue / 30) % 12;
	const a = sat * Math.min(light, 1 - light);
	const channel = (n: number) =>
		Math.round(255 * (light - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
	return (
		'#' +
		[channel(0), channel(8), channel(4)].map((c) => c.toString(16).padStart(2, '0')).join('')
	);
}

/** Hex colour used for both the 2D layer grid and the 3D view. */
export function colorForBlock(block: string): string {
	const id = normalizeBlock(block).split('[')[0].toLowerCase();
	if (!id) return '#b0b0b0';
	return lookup(id) ?? lookup(id.replace(/^stripped_/, '')) ?? fallback(id);
}
