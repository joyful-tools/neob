import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire, registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import packageJson from '../package.json' with { type: 'json' };
import { publicComponentEntries } from '../public-api';
import { componentDocumentation } from './agent-docs';

// @phosphor-icons/react declares "type": "module" while mapping "require" to a .js CJS file, which Node.js rejects.
// Resolve its ESM entry instead so Node.js 24 can load it synchronously via require(esm) during CJS export verification.
registerHooks({
	resolve(specifier, context, nextResolve) {
		if (specifier === '@phosphor-icons/react' && context.conditions.includes('require')) {
			return nextResolve(specifier, { ...context, conditions: ['import', 'node', 'default'] });
		}
		return nextResolve(specifier, context);
	},
});

const cjsRequire = createRequire(import.meta.url);
const packageRoot = path.resolve(import.meta.dirname, '..');
const distDirectory = path.join(packageRoot, 'dist');
const requiredEntries = ['index', ...publicComponentEntries];

function verifyPackedGuidance(requiredFiles: string[]): void {
	const directory = mkdtempSync(path.join(tmpdir(), 'neob-package-'));
	try {
		const archive = path.join(directory, 'neob.tgz');
		execFileSync('pnpm', ['pack', '--out', archive], { cwd: packageRoot });
		const consumer = path.join(directory, 'consumer');
		const installed = path.join(consumer, 'node_modules', packageJson.name);
		const binDirectory = path.join(consumer, 'node_modules/.bin');
		mkdirSync(installed, { recursive: true });
		mkdirSync(binDirectory, { recursive: true });
		execFileSync('tar', ['-xzf', archive, '--strip-components=1', '-C', installed]);
		for (const file of requiredFiles) {
			if (!existsSync(path.join(installed, file))) throw new Error(`Published tarball is missing agent guidance: ${file}`);
		}
		writeFileSync(path.join(consumer, 'package.json'), '{"private":true}\n');
		writeFileSync(path.join(consumer, 'AGENTS.md'), '# Consumer rules\n');
		const binLink = path.join(binDirectory, 'neob-agent-setup');
		symlinkSync(path.relative(binDirectory, path.join(installed, 'bin/setup-agent.mjs')), binLink);
		execFileSync(process.execPath, [binLink], { cwd: consumer });
		execFileSync(process.execPath, [binLink, '--check'], { cwd: consumer });
		const guidance = readFileSync(path.join(consumer, 'AGENTS.md'), 'utf8');
		const skill = readFileSync(path.join(consumer, '.agents/skills/build-ui-with-neob/SKILL.md'), 'utf8');
		if (!guidance.startsWith('# Consumer rules\n') || !skill.includes("that installed package's skills/build-ui-with-neob/SKILL.md")) {
			throw new Error('Packed consumer setup must preserve project guidance and read its installed dependency workflow.');
		}
	} finally {
		rmSync(directory, { recursive: true, force: true });
	}
}

async function verifyPackage(): Promise<void> {
	const { components, helpers } = componentDocumentation(packageRoot);
	const exportNames = new Map<string, string[]>([
		...components.map((component): [string, string[]] => [component.entry, component.exports]),
		['index', [...components.flatMap((component) => component.exports), ...helpers.map((helper) => helper.name)]],
	]);
	const guidanceFiles = [
		'README.md',
		'USAGE.md',
		'COMPONENTS.md',
		'AGENT_SETUP.md',
		'agents/project-instructions.md',
		'skills/build-ui-with-neob/SKILL.md',
		'bin/setup-agent.mjs',
	];
	for (const file of guidanceFiles) {
		if (!existsSync(path.join(packageRoot, file)) || !packageJson.files.includes(file)) {
			throw new Error(`Agent guidance must exist and be included in the published package: ${file}`);
		}
	}
	if (!packageJson.files.includes('src/components/ui/**/*.stories.tsx')) {
		throw new Error('Include canonical Storybook source examples in the published package.');
	}
	for (const entry of requiredEntries) {
		if (entry !== 'index') {
			const sourceEntry = path.join(packageRoot, 'src', 'components', 'ui', entry, 'index.ts');
			if (!existsSync(sourceEntry)) {
				throw new Error(`Missing source entry declared by public API manifest: ${sourceEntry}`);
			}
		}

		for (const extension of ['js', 'cjs', 'd.ts']) {
			const outputPath = path.join(distDirectory, `${entry}.${extension}`);
			if (!existsSync(outputPath)) {
				throw new Error(`Missing package output: ${outputPath}`);
			}
		}

		const esm: Record<string, unknown> = await import(pathToFileURL(path.join(distDirectory, `${entry}.js`)).href);
		const cjs: Record<string, unknown> = cjsRequire(path.join(distDirectory, `${entry}.cjs`));
		for (const name of exportNames.get(entry) ?? []) {
			if (!(name in esm) || !(name in cjs)) throw new Error(`Missing public runtime export in built package: ${entry}.${name}`);
		}
	}

	if (!existsSync(path.join(distDirectory, 'index.css'))) {
		throw new Error('Missing package stylesheet: dist/index.css');
	}
	verifyPackedGuidance([
		...guidanceFiles,
		...components.map((component) => component.story),
		...requiredEntries.map((entry) => `dist/${entry}.d.ts`),
	]);
}

await verifyPackage();
