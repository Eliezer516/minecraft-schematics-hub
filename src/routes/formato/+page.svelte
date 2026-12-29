<script lang="ts">
	import { resolve } from '$app/paths';
	import { useI18n } from '#lib/i18n/index.ts';
	import { MARKER } from '#lib/schema/model.ts';
	import starter from '#lib/samples/starter.mcsch?raw';

	const i18n = useI18n();
</script>

<svelte:head>
	<title>{i18n.t('meta.formatTitle')}</title>
</svelte:head>

{#snippet inline(code: string)}
	<code class="rounded bg-ink/[0.055] px-1.5 py-0.5 font-mono text-[13px] text-ink">{code}</code>
{/snippet}

<div class="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-14">
	<header class="max-w-2xl">
		<h1 class="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
			{i18n.locale === 'es' ? 'El formato .mcsch' : 'The .mcsch format'}
		</h1>
		<p class="mt-3 text-lg leading-relaxed text-ink/64">
			{i18n.locale === 'es'
				? 'Un archivo de texto contiene toda una construcción de Minecraft: una paleta de bloques y una cuadrícula por capa. Si sabes leer Markdown, sabes leer esto.'
				: 'One plain-text file holds a whole Minecraft build: a palette of blocks and one grid per layer. If you can read Markdown, you can read this.'}
		</p>
	</header>

	<div class="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-14">
		<div class="min-w-0 space-y-12 lg:col-span-7">
			{#if i18n.locale === 'es'}
				<section>
					<h2 class="text-xl font-semibold tracking-tight">Cómo es el archivo</h2>
					<p class="mt-3 leading-relaxed text-ink/64">
						Un esquema es un archivo de texto UTF-8 llamado <em>algo</em>.mcsch con tres partes opcionales: un
						frontmatter, una paleta y una o más capas. Las líneas en blanco se ignoran y las que empiezan por
						{@render inline('#')} o {@render inline('//')} son comentarios.
					</p>
				</section>

				<section>
					<h2 class="text-xl font-semibold tracking-tight">Frontmatter</h2>
					<p class="mt-3 leading-relaxed text-ink/64">
						Va entre dos líneas {@render inline('---')}, como en Markdown. Todas las claves son opcionales:
					</p>
					<ul class="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink/64 marker:text-ink/25">
						<li>{@render inline('name')}: título que se muestra en la búsqueda y en el visor.</li>
						<li>{@render inline('author')}: crédito para quien construyó el esquema.</li>
						<li>
							{@render inline('tags')}: etiquetas separadas por comas o entre corchetes, por ejemplo
							{@render inline('tags: [house, medieval]')}.
						</li>
						<li>{@render inline('mc')}: versión de Minecraft para la que está pensado.</li>
						<li>
							{@render inline('difficulty')}: {@render inline('easy')}, {@render inline('medium')} o
							{@render inline('hard')} (también se aceptan fácil, media y difícil). Si falta, se estima por
							el número de bloques para los filtros de la búsqueda.
						</li>
					</ul>
					<p class="mt-3 leading-relaxed text-ink/64">Las claves desconocidas se ignoran.</p>
				</section>

				<section>
					<h2 class="text-xl font-semibold tracking-tight">Paleta</h2>
					<p class="mt-3 leading-relaxed text-ink/64">
						{@render inline('@palette')} abre la lista de símbolos, una línea por bloque con la forma
						{@render inline('símbolo = bloque')}. El símbolo es un único carácter visible. El punto
						{@render inline('.')} es siempre aire y no se declara.
					</p>
					<p class="mt-3 leading-relaxed text-ink/64">
						Los bloques usan los ids de Minecraft; el prefijo {@render inline('minecraft:')} es opcional y se
						admiten estados entre corchetes, como
						{@render inline('oak_stairs[facing=north,half=bottom]')}. Todo símbolo que aparezca en una capa
						debe estar en la paleta.
					</p>
				</section>

				<section>
					<h2 class="text-xl font-semibold tracking-tight">Capas</h2>
					<p class="mt-3 leading-relaxed text-ink/64">
						{@render inline('@layer')} inicia una cuadrícula: una fila por línea, de atrás hacia adelante, y
						cada carácter es una columna de izquierda a derecha. Las capas van de abajo hacia arriba, así que
						la primera es la base. Todas las filas deben medir lo mismo de ancho y todas las capas tener el
						mismo número de filas.
					</p>
					<p class="mt-3 leading-relaxed text-ink/64">
						En el ejemplo de la derecha, la capa 1 es un anillo de adoquín de 5 × 5 y la capa 2 es un cuadrado
						de tablones de roble en el centro.
					</p>
				</section>

				<section>
					<h2 class="text-xl font-semibold tracking-tight">Publicar en un gist</h2>
					<p class="mt-3 leading-relaxed text-ink/64">
						Para que la búsqueda encuentre tu esquema, el gist debe ser público y cumplir dos condiciones:
					</p>
					<ul class="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink/64 marker:text-ink/25">
						<li>
							Contener un archivo cuyo nombre termine en {@render inline('.mcsch')}.
						</li>
						<li>
							Incluir la etiqueta {@render inline(MARKER)} en la descripción del gist.
						</li>
					</ul>
					<p class="mt-3 leading-relaxed text-ink/64">
						La búsqueda consulta los gists con esa etiqueta y un archivo .mcsch, y después comprueba la
						descripción y el archivo. Si algo falla, el gist no se lista.
					</p>
					<pre class="code mt-4 whitespace-pre-wrap">#mcsch-schematic #house #medieval — Oak Cottage</pre>
					<p class="mt-3 leading-relaxed text-ink/64">
						También puedes abrir cualquier gist pegando su URL en el editor: se verá igualmente, con un aviso
						si le falta algún requisito.
					</p>
				</section>
			{:else}
				<section>
					<h2 class="text-xl font-semibold tracking-tight">What the file looks like</h2>
					<p class="mt-3 leading-relaxed text-ink/64">
						A schematic is a UTF-8 text file named <em>something</em>.mcsch with up to three parts: optional
						frontmatter, a palette and one or more layers. Blank lines are ignored and lines starting with
						{@render inline('#')} or {@render inline('//')} are comments.
					</p>
				</section>

				<section>
					<h2 class="text-xl font-semibold tracking-tight">Frontmatter</h2>
					<p class="mt-3 leading-relaxed text-ink/64">
						It sits between two {@render inline('---')} lines, like Markdown. Every key is optional:
					</p>
					<ul class="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink/64 marker:text-ink/25">
						<li>{@render inline('name')}: title shown in search and in the viewer.</li>
						<li>{@render inline('author')}: credit for whoever built the schematic.</li>
						<li>
							{@render inline('tags')}: labels separated by commas or inside brackets, for example
							{@render inline('tags: [house, medieval]')}.
						</li>
						<li>{@render inline('mc')}: Minecraft version the build is meant for.</li>
						<li>
							{@render inline('difficulty')}: {@render inline('easy')}, {@render inline('medium')} or
							{@render inline('hard')} (easy, medium and hard are also accepted in Spanish). If missing,
							it is estimated from the block count for the search filters.
						</li>
					</ul>
					<p class="mt-3 leading-relaxed text-ink/64">Unknown keys are ignored.</p>
				</section>

				<section>
					<h2 class="text-xl font-semibold tracking-tight">Palette</h2>
					<p class="mt-3 leading-relaxed text-ink/64">
						{@render inline('@palette')} opens the symbol list, one block per line as
						{@render inline('symbol = block')}. A symbol is one visible character. The dot
						{@render inline('.')} is always air and is never declared.
					</p>
					<p class="mt-3 leading-relaxed text-ink/64">
						Blocks use Minecraft ids; the {@render inline('minecraft:')} prefix is optional and block states
						in brackets are allowed, such as
						{@render inline('oak_stairs[facing=north,half=bottom]')}. Every symbol used in a layer must be in
						the palette.
					</p>
				</section>

				<section>
					<h2 class="text-xl font-semibold tracking-tight">Layers</h2>
					<p class="mt-3 leading-relaxed text-ink/64">
						{@render inline('@layer')} starts a grid: one row per line, from back to front, and each character
						is a column from left to right. Layers are listed from the bottom up, so the first one is the
						base. Every row must have the same width and every layer the same number of rows.
					</p>
					<p class="mt-3 leading-relaxed text-ink/64">
						In the example on the right, layer 1 is a 5 × 5 cobblestone ring and layer 2 is a square of oak
						planks in the middle.
					</p>
				</section>

				<section>
					<h2 class="text-xl font-semibold tracking-tight">Publishing in a gist</h2>
					<p class="mt-3 leading-relaxed text-ink/64">
						For search to find your schematic, the gist must be public and meet two conditions:
					</p>
					<ul class="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink/64 marker:text-ink/25">
						<li>
							It contains a file whose name ends in {@render inline('.mcsch')}.
						</li>
						<li>
							Its description includes the tag {@render inline(MARKER)}.
						</li>
					</ul>
					<p class="mt-3 leading-relaxed text-ink/64">
						Search looks up gists with that tag and a .mcsch file, then checks the description and the file.
						If either is missing, the gist is not listed.
					</p>
					<pre class="code mt-4 whitespace-pre-wrap">#mcsch-schematic #house #medieval — Oak Cottage</pre>
					<p class="mt-3 leading-relaxed text-ink/64">
						You can still open any gist by pasting its URL in the editor: it renders as usual, with a notice
						if a requirement is missing.
					</p>
				</section>
			{/if}

			<div class="flex flex-wrap gap-3">
				<a href={resolve('/nuevo')} class="btn btn-primary">{i18n.t('home.ctaNew')}</a>
				<a href={resolve('/example')} class="btn btn-secondary">{i18n.t('home.example')}</a>
			</div>
		</div>

		<aside class="min-w-0 lg:col-span-5">
			<div class="lg:sticky lg:top-8">
				<p class="text-sm text-ink/56">
					{i18n.locale === 'es' ? 'Archivo de ejemplo' : 'Example file'}: <span class="font-mono">stone-platform.mcsch</span>
				</p>
				<pre class="code mt-2 max-h-[70vh] overflow-auto">{starter}</pre>
				<p class="mt-3 text-sm text-ink/56">
					{i18n.locale === 'es'
						? 'Un archivo válido con frontmatter, paleta y dos capas.'
						: 'A valid file with frontmatter, a palette and two layers.'}
				</p>
			</div>
		</aside>
	</div>
</div>
