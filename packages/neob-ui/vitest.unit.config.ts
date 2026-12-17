import path from 'node:path';

import { defineConfig } from 'vite-plus';

export default defineConfig({
	resolve: {
		alias: {
			'@': path.resolve(import.meta.dirname, './src'),
		},
	},
	test: {
		name: 'unit',
		environment: 'node',
		include: ['src/**/*.test.ts', 'scripts/**/*.test.ts', 'scripts/**/*.test.mjs'],
	},
});
