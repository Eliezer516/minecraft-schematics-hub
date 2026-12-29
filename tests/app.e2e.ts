import { expect, test, type Page } from '@playwright/test';

function watchErrors(page: Page) {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
	page.on('console', (message) => {
		if (message.type() === 'error') errors.push(`console: ${message.text()}`);
	});
	return errors;
}

test('home page explains the flow and starts in the browser language', async ({ page }) => {
	await page.goto('/');
	await expect(page).toHaveTitle(/mcsch hub/);
	await expect(page.locator('html')).toHaveAttribute('lang', 'en');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(
		'Build Minecraft schematics, layer by layer.'
	);
	await expect(page.getByRole('searchbox', { name: 'Search schematics' })).toBeVisible();
	await expect(page.locator('#how-heading + ol > li')).toHaveCount(3);
	await expect(page.getByRole('link', { name: 'See an example build' })).toHaveAttribute(
		'href',
		'/example'
	);
});

test('language switch translates the page and survives a reload', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Español' }).click();
	await expect(page.locator('html')).toHaveAttribute('lang', 'es');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(
		'Construye esquemas de Minecraft, capa por capa.'
	);
	await expect(page.getByRole('button', { name: 'Español' })).toHaveAttribute('aria-pressed', 'true');

	await page.reload();
	await expect(page.locator('html')).toHaveAttribute('lang', 'es');
	await expect(page.getByRole('heading', { level: 1 })).toContainText('Construye esquemas');

	await page.getByRole('button', { name: 'English' }).click();
	await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('example viewer steps through layers in 2D, 3D and materials', async ({ page }) => {
	const errors = watchErrors(page);
	await page.goto('/example');

	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Oak Cottage');
	await expect(page.getByText('Layer 1 of 9')).toBeVisible();
	await expect(page.getByRole('img', { name: 'Layer 1 plan of 9 by 9 blocks' })).toBeVisible();

	await page.getByRole('button', { name: 'Next layer' }).click();
	await expect(page.getByText('Layer 2 of 9')).toBeVisible();
	await expect(page.getByRole('img', { name: 'Layer 2 plan of 9 by 9 blocks' })).toBeVisible();

	await page.getByRole('button', { name: 'Go to layer 5' }).click();
	await expect(page.getByText('Layer 5 of 9')).toBeVisible();

	await page.keyboard.press('ArrowRight');
	await expect(page.getByText('Layer 6 of 9')).toBeVisible();
	await page.keyboard.press('ArrowLeft');
	await expect(page.getByText('Layer 5 of 9')).toBeVisible();

	// First layer has no previous; last layer has no next.
	await page.getByRole('button', { name: 'Go to layer 9' }).click();
	await expect(page.getByRole('button', { name: 'Next layer' })).toBeDisabled();
	await page.keyboard.press('ArrowRight');
	await expect(page.getByText('Layer 9 of 9')).toBeVisible();

	const materials = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Materials' }) });
	const spruce = materials.getByRole('listitem').filter({ hasText: 'Spruce Planks' });
	await expect(spruce).toContainText('165');
	await expect(page.getByText('340 blocks in total')).toBeVisible();

	await expect(page.getByRole('img', { name: /^3D view of Oak Cottage/ })).toBeVisible();
	await expect(page.locator('canvas')).toBeVisible();
	await expect(page.getByText('The 3D view needs WebGL')).toHaveCount(0);
	expect(errors).toEqual([]);
});

test('editor validates live and prepares the gist details', async ({ page }) => {
	const errors = watchErrors(page);
	await page.goto('/nuevo');

	const source = page.getByRole('textbox', { name: 'Source' });
	await expect(source).toBeVisible();
	await expect(page.getByText('Valid schematic')).toBeVisible();
	await expect(page.getByText('Layer 1 of 2')).toBeVisible();
	await expect(page.locator('pre.code').filter({ hasText: 'Stone Platform' })).toHaveText(
		'#mcsch-schematic #starter — Stone Platform'
	);
	await expect(page.getByRole('button', { name: 'Download stone-platform.mcsch' })).toBeVisible();

	await source.fill('@palette\ns = stone\n@layer\ns.s\nss\n');
	await expect(page.getByText('1 error')).toBeVisible();
	await expect(page.getByRole('alert')).toContainText(
		'This row is 2 wide, but the first row is 3.'
	);
	await expect(
		page.getByText('The preview appears here once the file has no errors.')
	).toBeVisible();

	await source.fill('---\nname: Tiny Hut\ntags: [tent]\n---\n@palette\ns = oak_planks\n@layer\nsss\ns.s\nsss\n');
	await expect(page.getByText('Valid schematic')).toBeVisible();
	await expect(page.getByText('Layer 1 of 1')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Download tiny-hut.mcsch' })).toBeVisible();
	await expect(page.locator('pre.code').filter({ hasText: 'Tiny Hut' })).toHaveText(
		'#mcsch-schematic #tent — Tiny Hut'
	);

	await page.getByRole('button', { name: 'Materials', exact: true }).click();
	await expect(page.getByRole('listitem').filter({ hasText: 'Oak Planks' })).toContainText('8');

	await page.getByRole('button', { name: '3D', exact: true }).click();
	await expect(page.locator('canvas')).toBeVisible();

	await page.getByLabel('Gist URL').fill('not a gist');
	await page.getByRole('button', { name: 'Open gist', exact: true }).click();
	await expect(page.getByRole('alert')).toHaveText('That does not look like a gist URL or gist ID.');
	expect(errors).toEqual([]);
});

test('format page documents the language in both locales', async ({ page }) => {
	await page.goto('/formato');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('The .mcsch format');
	await expect(page.getByText('#mcsch-schematic', { exact: true }).first()).toBeVisible();
	await expect(page.locator('aside pre.code')).toContainText('@palette');

	await page.getByRole('button', { name: 'Español' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('El formato .mcsch');
});

test('invalid gist ids show a helpful message, unknown routes show the error page', async ({ page }) => {
	await page.goto('/gist/not-a-gist');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Schematic not found');

	const response = await page.goto('/no-existe');
	expect(response?.status()).toBe(404);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
});
