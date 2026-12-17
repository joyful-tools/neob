import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { renderComponentCatalog } from './agent-docs';
import { verifyUsageDocumentation } from './verify-usage';

const packageRoot = path.resolve(import.meta.dirname, '..');
const output = path.join(packageRoot, 'COMPONENTS.md');
verifyUsageDocumentation(packageRoot);
const catalog = renderComponentCatalog(packageRoot);

if (process.argv.includes('--check')) {
	if (!existsSync(output) || readFileSync(output, 'utf8') !== catalog)
		throw new Error('Component guidance is stale. Run bun run docs:generate and commit COMPONENTS.md.');
} else {
	writeFileSync(output, catalog);
}
