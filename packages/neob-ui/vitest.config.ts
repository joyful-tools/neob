import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig, mergeConfig } from 'vitest/config';

import viteConfig from './vite.config';

const rootDirectory = path.dirname(fileURLToPath(import.meta.url));

export default mergeConfig(
	viteConfig,
	defineConfig({
		plugins: [
			storybookTest({
				configDir: path.resolve(rootDirectory, '../../.storybook'),
				storybookScript: 'bun run storybook --ci',
			}),
		],
		test: {
			name: 'storybook',
			// Documentation stories can group several viewport scenarios into one play function.
			testTimeout: 60_000,
			api: { host: '127.0.0.1', allowWrite: true, allowExec: true },
			browser: {
				enabled: true,
				// Touch and safe-area stories use CDP, which requires explicit API permissions.
				api: { host: '127.0.0.1', allowWrite: true, allowExec: true },
				provider: playwright(),
				headless: true,
				instances: [{ browser: 'chromium' }],
			},
			setupFiles: [path.resolve(rootDirectory, '../../.storybook/vitest.setup.ts')],
			coverage: {
				provider: 'v8',
				reporter: ['text', 'html', 'lcov', 'json', 'json-summary'],
				reportOnFailure: true,
				reportsDirectory: path.resolve(rootDirectory, '../../coverage/storybook'),
				exclude: ['dist/**', 'storybook-static/**', '**/*.stories.*', '.storybook/**', 'src/lib/storybook-interactions.ts'],
			},
		},
	}),
);
