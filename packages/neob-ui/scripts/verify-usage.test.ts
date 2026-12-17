import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import { documentationApi, verifyUsageMarkdown } from './verify-usage';

const api = documentationApi(path.resolve(import.meta.dirname, '..'));

function check(example: string): void {
	verifyUsageMarkdown(`\`\`\`tsx\n${example}\n\`\`\``, 'USAGE.md', api);
}

describe('consumer usage API checks', () => {
	it('rejects obsolete props and invented variant values', () => {
		expect(() => check('<Button isLoading />')).toThrow('Button.isLoading');
		expect(() => check('<Button variant="primary" />')).toThrow('no longer accepts');
	});

	it('rejects removed compound parts and exports', () => {
		expect(() => check('<Tabs.Unknown />')).toThrow('Tabs.Unknown');
		expect(() => check("import { TabsList } from '@joyful.tools/neob';")).toThrow('TabsList');
	});

	it('checks granular imports and aliased component props', () => {
		expect(() => check("import { Button } from '@joyful.tools/neob/input';")).toThrow('Button');
		expect(() => check("import { Button as Save } from '@joyful.tools/neob/button'; <Save isLoading />")).toThrow('Save.isLoading');
		expect(() => check('import { Button as Save } from \'@joyful-tools/neob/button\'; <Save variant="subtle" />')).not.toThrow();
	});

	it('accepts current props, compound parts, native attributes, and example placeholders', () => {
		expect(() => check('<Button variant="subtle" action={saveChanges} aria-label="Save" data-test="save" />')).not.toThrow();
		expect(() => check('<Tabs.List variant="segmented"><Tabs.Trigger value="a">One</Tabs.Trigger></Tabs.List>')).not.toThrow();
		expect(() => check('<Input value={…} onChange={…} />')).not.toThrow();
	});
});
