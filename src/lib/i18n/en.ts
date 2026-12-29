const en = {
	'meta.homeTitle': 'mcsch hub — Minecraft schematics, layer by layer',
	'meta.newTitle': 'New schematic — mcsch hub',
	'meta.formatTitle': 'File format — mcsch hub',
	'meta.exampleTitle': 'Oak Cottage example — mcsch hub',
	'meta.gistTitle': '{name} — mcsch hub',

	'nav.skip': 'Skip to content',
	'nav.home': 'mcsch hub home',
	'nav.search': 'Search',
	'nav.new': 'New schematic',
	'nav.format': 'Format',
	'nav.example': 'Example',
	'nav.language': 'Language',

	'home.eyebrow': 'Minecraft schematics in one text file',
	'home.h1': 'Build Minecraft schematics, layer by layer.',
	'home.lede':
		'A .mcsch file is a plain-text blueprint: a palette of blocks and one grid per layer. It lives in a public GitHub Gist, and anyone can open it here and follow the build from the ground up.',
	'home.searchLabel': 'Search schematics',
	'home.searchPlaceholder': 'Search by name, block or tag',
	'home.searchButton': 'Search',
	'home.browse': 'Browse all schematics',
	'home.example': 'See an example build',
	'home.howTitle': 'How it works',
	'home.how1Title': 'Write',
	'home.how1Text':
		'Describe blocks by symbol and draw each layer from the bottom up in a .mcsch file.',
	'home.how2Title': 'Publish',
	'home.how2Text':
		'Save it as a public GitHub Gist with a .mcsch file and {marker} in the description.',
	'home.how3Title': 'Build',
	'home.how3Text':
		'Find it here, then step through every layer in 2D and turn the result around in 3D.',
	'home.ctaNew': 'Start a new schematic',
	'home.ctaFormat': 'Read the format',
	'home.tagNote':
		'Listed gists carry {marker} in the description and contain a valid .mcsch file.',

	'search.resultsFor': 'Results for “{query}”',
	'search.allResults': 'All published schematics',
	'search.countOne': '1 gist found',
	'search.countMany': '{count} gists found',
	'search.noneTitle': 'No schematics found',
	'search.noneWithQuery':
		'Nothing matches “{query}”. Try a shorter word, or browse everything.',
	'search.none':
		'No published schematics yet. The first ones will show up as soon as someone shares a public gist with {marker} in its description.',
	'search.failedTitle': 'GitHub search is not answering',
	'search.failedText':
		'Gist search is a page we read, not an official API. Wait a moment and try again.',
	'search.retry': 'Try again',
	'search.noDescription': 'No description',
	'search.by': 'by {owner}',
	'search.updated': 'Updated {date}',
	'search.layersOne': '1 layer',
	'search.layersMany': '{count} layers',
	'search.blocksOne': '1 block',
	'search.blocksMany': '{count} blocks',
	'search.dims': '{w} × {d} × {h}',
	'search.filterTag': 'Tag',
	'search.allTags': 'All',
	'search.countFilteredOne': '1 of {total} gists',
	'search.countFilteredMany': '{shown} of {total} gists',
	'search.noneFilteredTitle': 'No schematics match these filters',
	'search.noneFilteredText': 'Try another tag or difficulty, or clear the filters to see all {total}.',
	'search.clearFilters': 'Clear filters',

	'difficulty.label': 'Difficulty',
	'difficulty.all': 'Any',
	'difficulty.easy': 'Easy',
	'difficulty.medium': 'Medium',
	'difficulty.hard': 'Hard',

	'viewer.searchLink': 'Search',
	'viewer.openGist': 'Open gist',
	'viewer.download': 'Download .mcsch',
	'viewer.copy': 'Copy source',
	'viewer.copied': 'Copied',
	'viewer.copyFailed': 'Copying failed. Select the text and copy it manually.',
	'viewer.warnTag':
		'This gist does not include {marker} in its description, so it does not appear in search.',
	'viewer.warnFile':
		'No file ending in .mcsch was found, so “{file}” is shown instead. Rename it to .mcsch so others can find it.',
	'viewer.notFoundTitle': 'Schematic not found',
	'viewer.notFoundText':
		'This gist does not exist, is private, or GitHub did not answer. Check the link and try again.',
	'viewer.parseTitle': 'This file could not be read',
	'viewer.parseText': 'The gist was found, but its .mcsch file has errors:',
	'viewer.width': 'Width {n}',
	'viewer.depth': 'Depth {n}',
	'viewer.height': 'Height {n}',
	'viewer.updated': 'Updated {date}',
	'viewer.exampleNotice':
		'This is a local example, not a published gist. Copy the file and share it as a public gist to make it searchable.',
	'viewer.exampleOpenEditor': 'Open in editor',
	'viewer.exampleCopy': 'Copy .mcsch',

	'layers.title': 'Layers',
	'layers.position': 'Layer {current} of {total}',
	'layers.fromBottom': 'Building from the bottom up',
	'layers.prev': 'Previous layer',
	'layers.next': 'Next layer',
	'layers.jump': 'Go to layer {n}',
	'layers.onThisLayer': 'On this layer',
	'layers.gridLabel': 'Layer {n} plan of {w} by {d} blocks',
	'layers.air': 'Air',

	'viewer3d.title': '3D view',
	'viewer3d.label': '3D view of {name}. Drag to rotate and scroll to zoom.',
	'viewer3d.hint': 'Drag to rotate · scroll to zoom',
	'viewer3d.failed':
		'The 3D view needs WebGL, which is not available in this browser. The layer grids still show the whole build.',

	'materials.title': 'Materials',
	'materials.totalOne': '1 block in total',
	'materials.totalMany': '{count} blocks in total',
	'materials.empty': 'This schematic only contains air.',

	'editor.title': 'New schematic',
	'editor.lede':
		'Write or paste a .mcsch file. The preview updates as you type. When the file has no errors, publish it as a public GitHub Gist.',
	'editor.source': 'Source',
	'editor.untitled': 'Untitled schematic',
	'editor.valid': 'Valid schematic',
	'editor.invalidOne': '1 error',
	'editor.invalidMany': '{count} errors',
	'editor.preview': 'Preview',
	'editor.tabLayers': 'Layers',
	'editor.tab3d': '3D',
	'editor.tabBlocks': 'Materials',
	'editor.previewEmpty': 'The preview appears here once the file has no errors.',
	'editor.publishTitle': 'Publish as a GitHub Gist',
	'editor.publishLede':
		'There are no accounts here. A public gist is the whole database; these four steps make your schematic show up in search.',
	'editor.step1Title': 'Copy the file',
	'editor.step1Text': 'Use the buttons below, or download {file}.',
	'editor.step2Title': 'Create a public gist',
	'editor.step2Text':
		'Open gist.github.com, paste the file, and make sure its name ends in .mcsch.',
	'editor.step3Title': 'Set the description',
	'editor.step3Text':
		'The description must contain {marker}. Copy the suggested one below.',
	'editor.step4Title': 'Check the result',
	'editor.step4Text':
		'Create the public gist, paste its URL here and open it. If it loads without warnings, it is searchable.',
	'editor.copyFile': 'Copy file',
	'editor.download': 'Download {file}',
	'editor.description': 'Suggested description',
	'editor.copyDescription': 'Copy description',
	'editor.openGist': 'Open gist.github.com',
	'editor.checkLabel': 'Gist URL',
	'editor.checkPlaceholder': 'https://gist.github.com/you/…',
	'editor.checkButton': 'Open gist',
	'editor.checkInvalid': 'That does not look like a gist URL or gist ID.',

	'error.frontmatter-unclosed':
		'The frontmatter starts with --- but never closes with another ---.',
	'error.frontmatter-line': 'Expected “key: value” inside the frontmatter.',
	'error.unknown-directive': 'Unknown directive {directive}. Use @palette or @layer.',
	'error.directive-syntax': '{directive} does not take anything else on the same line.',
	'error.duplicate-palette': '@palette can only appear once.',
	'error.palette-syntax': 'Expected “symbol = block”, for example “s = stone”.',
	'error.palette-symbol':
		'{symbol} is not a valid symbol. Use one visible character, not a dot or a space.',
	'error.palette-duplicate': 'The symbol {symbol} is already defined in the palette.',
	'error.unexpected-line': 'This line is outside @palette and @layer, so it is not used.',
	'error.empty-layer': '@layer needs at least one row below it.',
	'error.row-width':
		'This row is {got} wide, but the first row is {expected}. Every row must have the same width.',
	'error.layer-height':
		'This layer has {got} rows, but the first layer has {expected}. Every layer must have the same depth.',
	'error.unknown-symbol': 'Symbol {symbol} is not in the palette.',
	'error.no-layers': 'Add at least one @layer.',
	'error.line': 'Line {line}',

	'footer.note': 'Schematics live in public GitHub Gists. One file, one tag: {marker}.',

	'errorPage.title': 'Page not found',
	'errorPage.text': 'The page you asked for does not exist.',
	'errorPage.home': 'Go to search'
} as const;

export default en;
export type Key = keyof typeof en;
