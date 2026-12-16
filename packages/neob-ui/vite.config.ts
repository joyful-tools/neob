import path from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { defineConfig, lazyPlugins } from 'vite-plus';

import packageJson from './package.json' with { type: 'json' };
import { publicComponentEntries } from './public-api.ts';

const componentsDir = path.resolve(import.meta.dirname, 'src/components/ui');
const externalDependencies = [...Object.keys(packageJson.dependencies), ...Object.keys(packageJson.peerDependencies)];

const entryPoints: Record<string, string> = {
	index: path.resolve(import.meta.dirname, 'src/index.ts'),
};

for (const entry of publicComponentEntries) {
	entryPoints[entry] = path.resolve(componentsDir, entry, 'index.ts');
}

export default defineConfig({
	optimizeDeps: {
		// Prebundle subpath imports before browser tests to prevent mid-run dependency reloads.
		include: ['@base-ui/react', '@base-ui/react/*'],
	},
	plugins: lazyPlugins(() => [
		tailwindcss(),
		react(),
		dts({
			insertTypesEntry: true,
			tsconfigPath: './tsconfig.json',
			include: ['src'],
			exclude: ['src/**/*.stories.tsx', 'src/**/*.test.ts'],
		}),
	]),
	resolve: {
		alias: {
			'@': path.resolve(import.meta.dirname, './src'),
		},
	},
	build: {
		lib: {
			entry: entryPoints,
			name: 'neob',
			formats: ['es', 'cjs'],
			cssFileName: 'index',
			fileName: (format, entryName) => `${entryName}.${format === 'es' ? 'js' : 'cjs'}`,
		},
		rolldownOptions: {
			external: (id) => externalDependencies.some((dependency) => id === dependency || id.startsWith(`${dependency}/`)),
		},
		sourcemap: true,
		minify: true,
	},
});
