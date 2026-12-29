# mcsch hub

Share and view Minecraft schematics as a single text file, layer by layer. Schematics are plain
`.mcsch` files stored in public GitHub Gists; the app finds tagged gists, verifies them, and renders
each one as a stack of 2D layer grids, an isometric 3D view and a materials list.

No accounts, no database: a public gist is the whole backend.

## How it works

- **Write** a `.mcsch` file in the editor at `/nuevo` (Markdown frontmatter, `@palette`, `@layer`
  grids from bottom to top). The preview and validation update as you type.
- **Publish** it as a public gist. The file name must end in `.mcsch` and the gist description must
  contain `#mcsch-schematic`. The editor prepares the file name and a suggested description.
- **Find** it at `/`, which lists every published schematic, and narrow the list by text, tag or
  difficulty. Any gist also opens directly at `/gist/<id>` or by pasting its URL in the editor.
  Gists that do not meet the two conditions still open, with a warning.

Search reads `gist.github.com/search?q=#mcsch-schematic filename:*.mcsch <query>` (there is no gist
search API), then checks every candidate through `api.github.com/gists/<id>`: description tag, a
`.mcsch` file, and a successful parse. HTML scraping is isolated in `src/lib/server/gist.ts`.

## Format

```
---
name: Stone Platform
tags: [starter]
mc: 1.21
---
@palette
s = cobblestone
o = oak_planks
@layer
sssss
s...s
sssss
```

- Frontmatter is optional (`name`, `author`, `tags`, `difficulty`, `mc`; unknown keys are ignored).
  `difficulty` is `easy`, `medium` or `hard` (Spanish `fácil`/`media`/`difícil` also work); when it is
  missing, the app estimates it from the block count (up to 60 easy, up to 250 medium, otherwise hard).
- `@palette` lists `symbol = block_id`, one per line. `.` is always air and is never declared. The
  `minecraft:` prefix is optional and block states in brackets are kept.
- `@layer` starts a grid, one row per line (back to front, characters left to right). The first
  layer is the bottom one. Every row must be the same width and every layer the same depth.
- Blank lines are ignored; `#` and `//` start full-line comments.

The full reference is at `/formato` in English and Spanish (the UI is bilingual; the language comes
from the `locale` cookie or `Accept-Language`).

## Stack

SvelteKit 3 + Svelte 5 (runes), Tailwind CSS 4, three.js for the 3D view, Vitest for unit tests and
Playwright for end-to-end tests. Inter Variable is bundled via `@fontsource-variable/inter`.

## Development

```sh
pnpm install
pnpm dev           # dev server
pnpm build         # production build
pnpm preview       # serve the build on :4173
pnpm check         # svelte-check
pnpm test:unit     # Vitest (parser, gist URL, gist search/loading with a fake fetch)
pnpm test:e2e      # Playwright (builds and previews on :4173; needs browsers)
pnpm test          # unit + e2e
```

## Limits and notes

- Only `.mcsch` files are supported; WorldEdit `.schem` and Litematica `.litematic` are out of scope.
- Unauthenticated GitHub API calls are limited to 60 requests per hour per IP, so search results and
  gists are cached in memory for a few minutes. The cache is per server process.
- Gist search page scraping may break if GitHub changes its HTML; search then shows a retry notice
  instead of results.
- Deployment targets Vercel through `@sveltejs/adapter-vercel` (`pnpm dlx vercel@latest deploy --prod`).
