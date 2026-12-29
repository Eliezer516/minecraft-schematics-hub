import { defineConfig } from '@playwright/test';

export default defineConfig({
	use: { baseURL: 'http://localhost:4173' },
	webServer: {
		// Call vite through node so the web server also starts where cmd.exe cannot resolve a pnpm shim.
		command: 'node node_modules/vite/bin/vite.js build && node node_modules/vite/bin/vite.js preview',
		url: 'http://localhost:4173',
		timeout: 120_000,
		reuseExistingServer: true
	},
	testMatch: '**/*.e2e.{ts,js}'
});
