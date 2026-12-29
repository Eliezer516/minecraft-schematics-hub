import type { Key } from './en';

const es: Record<Key, string> = {
	'meta.homeTitle': 'mcsch hub — esquemas de Minecraft, capa por capa',
	'meta.newTitle': 'Nuevo esquema — mcsch hub',
	'meta.formatTitle': 'Formato de archivo — mcsch hub',
	'meta.exampleTitle': 'Ejemplo: cabaña de roble — mcsch hub',
	'meta.gistTitle': '{name} — mcsch hub',

	'nav.skip': 'Saltar al contenido',
	'nav.home': 'Inicio de mcsch hub',
	'nav.search': 'Buscar',
	'nav.new': 'Nuevo esquema',
	'nav.format': 'Formato',
	'nav.example': 'Ejemplo',
	'nav.language': 'Idioma',

	'home.eyebrow': 'Esquemas de Minecraft en un solo archivo de texto',
	'home.h1': 'Construye esquemas de Minecraft, capa por capa.',
	'home.lede':
		'Un archivo .mcsch es un plano en texto plano: una paleta de bloques y una cuadrícula por capa. Vive en un gist público de GitHub y cualquiera puede abrirlo aquí y seguir la construcción desde los cimientos.',
	'home.searchLabel': 'Buscar esquemas',
	'home.searchPlaceholder': 'Busca por nombre, bloque o etiqueta',
	'home.searchButton': 'Buscar',
	'home.browse': 'Ver todos los esquemas',
	'home.example': 'Ver una construcción de ejemplo',
	'home.howTitle': 'Cómo funciona',
	'home.how1Title': 'Escribe',
	'home.how1Text':
		'Asigna un símbolo a cada bloque y dibuja cada capa de abajo hacia arriba en un archivo .mcsch.',
	'home.how2Title': 'Publica',
	'home.how2Text':
		'Guárdalo como gist público de GitHub con un archivo .mcsch y {marker} en la descripción.',
	'home.how3Title': 'Construye',
	'home.how3Text':
		'Encuéntralo aquí, recorre cada capa en 2D y gira el resultado en 3D.',
	'home.ctaNew': 'Empezar un esquema',
	'home.ctaFormat': 'Leer el formato',
	'home.tagNote':
		'Los gists listados llevan {marker} en la descripción y contienen un archivo .mcsch válido.',

	'search.resultsFor': 'Resultados para «{query}»',
	'search.allResults': 'Todos los esquemas publicados',
	'search.countOne': '1 gist encontrado',
	'search.countMany': '{count} gists encontrados',
	'search.noneTitle': 'No se encontraron esquemas',
	'search.noneWithQuery':
		'Nada coincide con «{query}». Prueba con una palabra más corta o mira todos los esquemas.',
	'search.none':
		'Todavía no hay esquemas publicados. Los primeros aparecerán en cuanto alguien comparta un gist público con {marker} en la descripción.',
	'search.failedTitle': 'La búsqueda de GitHub no responde',
	'search.failedText':
		'La búsqueda de gists es una página que leemos, no una API oficial. Espera un momento e inténtalo de nuevo.',
	'search.retry': 'Reintentar',
	'search.noDescription': 'Sin descripción',
	'search.by': 'por {owner}',
	'search.updated': 'Actualizado el {date}',
	'search.layersOne': '1 capa',
	'search.layersMany': '{count} capas',
	'search.blocksOne': '1 bloque',
	'search.blocksMany': '{count} bloques',
	'search.dims': '{w} × {d} × {h}',
	'search.filterTag': 'Etiqueta',
	'search.allTags': 'Todas',
	'search.countFilteredOne': '1 de {total} gists',
	'search.countFilteredMany': '{shown} de {total} gists',
	'search.noneFilteredTitle': 'Ningún esquema coincide con estos filtros',
	'search.noneFilteredText': 'Prueba con otra etiqueta o dificultad, o quita los filtros para ver los {total}.',
	'search.clearFilters': 'Quitar filtros',

	'difficulty.label': 'Dificultad',
	'difficulty.all': 'Cualquiera',
	'difficulty.easy': 'Fácil',
	'difficulty.medium': 'Media',
	'difficulty.hard': 'Difícil',

	'viewer.searchLink': 'Buscar',
	'viewer.openGist': 'Abrir gist',
	'viewer.download': 'Descargar .mcsch',
	'viewer.copy': 'Copiar código',
	'viewer.copied': 'Copiado',
	'viewer.copyFailed': 'No se pudo copiar. Selecciona el texto y cópialo a mano.',
	'viewer.warnTag':
		'Este gist no incluye {marker} en la descripción, así que no aparece en la búsqueda.',
	'viewer.warnFile':
		'No se encontró ningún archivo terminado en .mcsch, así que se muestra «{file}». Cámbiale el nombre a .mcsch para que otros lo encuentren.',
	'viewer.notFoundTitle': 'Esquema no encontrado',
	'viewer.notFoundText':
		'Este gist no existe, es privado o GitHub no respondió. Revisa el enlace e inténtalo de nuevo.',
	'viewer.parseTitle': 'No se pudo leer este archivo',
	'viewer.parseText': 'El gist existe, pero su archivo .mcsch tiene errores:',
	'viewer.width': 'Ancho {n}',
	'viewer.depth': 'Fondo {n}',
	'viewer.height': 'Alto {n}',
	'viewer.updated': 'Actualizado el {date}',
	'viewer.exampleNotice':
		'Este es un ejemplo local, no un gist publicado. Copia el archivo y compártelo como gist público para que se pueda buscar.',
	'viewer.exampleOpenEditor': 'Abrir en el editor',
	'viewer.exampleCopy': 'Copiar .mcsch',

	'layers.title': 'Capas',
	'layers.position': 'Capa {current} de {total}',
	'layers.fromBottom': 'Se construye de abajo hacia arriba',
	'layers.prev': 'Capa anterior',
	'layers.next': 'Capa siguiente',
	'layers.jump': 'Ir a la capa {n}',
	'layers.onThisLayer': 'En esta capa',
	'layers.gridLabel': 'Plano de la capa {n}, de {w} por {d} bloques',
	'layers.air': 'Aire',

	'viewer3d.title': 'Vista 3D',
	'viewer3d.label': 'Vista 3D de {name}. Arrastra para girar y usa la rueda para acercar.',
	'viewer3d.hint': 'Arrastra para girar · rueda para acercar',
	'viewer3d.failed':
		'La vista 3D necesita WebGL, que no está disponible en este navegador. Las capas en 2D siguen mostrando toda la construcción.',

	'materials.title': 'Materiales',
	'materials.totalOne': '1 bloque en total',
	'materials.totalMany': '{count} bloques en total',
	'materials.empty': 'Este esquema solo contiene aire.',

	'editor.title': 'Nuevo esquema',
	'editor.lede':
		'Escribe o pega un archivo .mcsch. La vista previa se actualiza mientras escribes. Cuando el archivo no tenga errores, publícalo como gist público de GitHub.',
	'editor.source': 'Código',
	'editor.untitled': 'Esquema sin título',
	'editor.valid': 'Esquema válido',
	'editor.invalidOne': '1 error',
	'editor.invalidMany': '{count} errores',
	'editor.preview': 'Vista previa',
	'editor.tabLayers': 'Capas',
	'editor.tab3d': '3D',
	'editor.tabBlocks': 'Materiales',
	'editor.previewEmpty': 'La vista previa aparece aquí cuando el archivo no tiene errores.',
	'editor.publishTitle': 'Publicar como gist de GitHub',
	'editor.publishLede':
		'Aquí no hay cuentas. Un gist público es toda la base de datos; estos cuatro pasos hacen que tu esquema aparezca en la búsqueda.',
	'editor.step1Title': 'Copia el archivo',
	'editor.step1Text': 'Usa los botones de abajo o descarga {file}.',
	'editor.step2Title': 'Crea un gist público',
	'editor.step2Text':
		'Abre gist.github.com, pega el archivo y asegúrate de que su nombre termine en .mcsch.',
	'editor.step3Title': 'Pon la descripción',
	'editor.step3Text':
		'La descripción debe contener {marker}. Copia la sugerida aquí abajo.',
	'editor.step4Title': 'Comprueba el resultado',
	'editor.step4Text':
		'Crea el gist público, pega su URL aquí y ábrelo. Si carga sin avisos, ya se puede encontrar en la búsqueda.',
	'editor.copyFile': 'Copiar archivo',
	'editor.download': 'Descargar {file}',
	'editor.description': 'Descripción sugerida',
	'editor.copyDescription': 'Copiar descripción',
	'editor.openGist': 'Abrir gist.github.com',
	'editor.checkLabel': 'URL del gist',
	'editor.checkPlaceholder': 'https://gist.github.com/tu-usuario/…',
	'editor.checkButton': 'Abrir gist',
	'editor.checkInvalid': 'Eso no parece la URL ni el ID de un gist.',

	'error.frontmatter-unclosed':
		'El frontmatter empieza con --- pero nunca se cierra con otro ---.',
	'error.frontmatter-line': 'Se esperaba «clave: valor» dentro del frontmatter.',
	'error.unknown-directive': 'Directiva desconocida {directive}. Usa @palette o @layer.',
	'error.directive-syntax': '{directive} no admite nada más en la misma línea.',
	'error.duplicate-palette': '@palette solo puede aparecer una vez.',
	'error.palette-syntax': 'Se esperaba «símbolo = bloque», por ejemplo «s = stone».',
	'error.palette-symbol':
		'{symbol} no es un símbolo válido. Usa un solo carácter visible, que no sea un punto ni un espacio.',
	'error.palette-duplicate': 'El símbolo {symbol} ya está definido en la paleta.',
	'error.unexpected-line': 'Esta línea está fuera de @palette y @layer, así que no se usa.',
	'error.empty-layer': '@layer necesita al menos una fila debajo.',
	'error.row-width':
		'Esta fila mide {got} y la primera mide {expected}. Todas las filas deben tener el mismo ancho.',
	'error.layer-height':
		'Esta capa tiene {got} filas y la primera tiene {expected}. Todas las capas deben tener el mismo fondo.',
	'error.unknown-symbol': 'El símbolo {symbol} no está en la paleta.',
	'error.no-layers': 'Añade al menos un @layer.',
	'error.line': 'Línea {line}',

	'footer.note': 'Los esquemas viven en gists públicos de GitHub. Un archivo, una etiqueta: {marker}.',

	'errorPage.title': 'Página no encontrada',
	'errorPage.text': 'La página que buscas no existe.',
	'errorPage.home': 'Ir a la búsqueda'
};

export default es;
