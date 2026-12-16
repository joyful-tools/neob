import path from 'node:path';

import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig, lazyPlugins } from 'vite-plus';

export default defineConfig({
	// Storybook already builds these files; Vite only packages them as static assets.
	publicDir: path.resolve(import.meta.dirname, '../../storybook-static'),
	plugins: lazyPlugins(() => [cloudflare({ types: { generate: false } })]),
});
