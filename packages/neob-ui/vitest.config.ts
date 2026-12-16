import path from 'node:path';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { defineConfig, mergeConfig } from 'vite-plus';
import { playwright } from 'vite-plus/test/browser-playwright';

import viteConfig from './vite.config.ts';

const rootDirectory = import.meta.dirname;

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
			// Keep animation and layout assertions stable while collecting browser coverage.
			maxWorkers: 2,
			// Touch and safe-area stories use CDP, which requires explicit API permissions.
			api: { host: '127.0.0.1', allowWrite: true, allowExec: true },
			browser: {
				enabled: true,
				provider: playwright(),
				headless: true,
				instances: [{ browser: 'chromium' }],
			},
			setupFiles: [path.resolve(rootDirectory, '../../.storybook/vitest.setup.ts')],
		},
	}),
);
