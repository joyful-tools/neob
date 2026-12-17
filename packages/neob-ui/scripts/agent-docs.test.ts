import path from 'node:path';

import ts from 'typescript';
import { describe, expect, it } from 'vite-plus/test';

import { publicComponentEntries } from '../public-api';
import { componentDocumentation, describeStories, publicExports, renderComponentCatalog } from './agent-docs';

function parse(source: string): ts.SourceFile {
	return ts.createSourceFile('example.stories.tsx', source, ts.ScriptTarget.Latest, true);
}

describe('agent component guidance', () => {
	it('tracks runtime exports without treating type exports as components', () => {
		expect(
			publicExports(parse("export { Control, type ControlProps } from './control'; export type { Action } from './actions';")),
		).toEqual([{ name: 'Control', module: './control' }]);
	});

	it('rejects wildcard exports that could silently hide new components', () => {
		expect(() => publicExports(parse("export * from './control';"))).toThrow('explicit named exports');
		expect(() => publicExports(parse('export function Control() {}'))).toThrow('explicit named exports');
	});

	it('reads typed stories and keeps example locations aligned with source', () => {
		const result = describeStories(
			parse(`
const meta = {
  title: 'Inputs/Control', component: Control,
  parameters: { docs: { description: { component: 'Choose one value.' } } }
} satisfies Meta<typeof Control>;
export const Default: Story = {
  parameters: { docs: { description: { story: 'Choose a billing period.' } } },
  args: { value: 'monthly' }
};`),
		);
		expect(result).toEqual({
			name: 'Control',
			description: 'Choose one value.',
			examples: [{ name: 'Default', description: 'Choose a billing period.', line: 6 }],
		});
	});

	it('requires guidance when an example is added without a use case', () => {
		expect(() => describeStories(parse('export const NewExample = { args: {} };'))).toThrow('use-case description');
	});

	it('requires a component selection description', () => {
		expect(() => describeStories(parse('const meta = { title: "Inputs/Control" };'))).toThrow('component description');
	});

	it('covers every public entry with current source examples and all exported helpers', () => {
		const packageRoot = path.resolve(import.meta.dirname, '..');
		const { components, helpers } = componentDocumentation(packageRoot);
		expect(components.map((component) => component.entry)).toEqual([...publicComponentEntries]);
		expect(helpers.map((helper) => helper.name)).toContain('cn');
		const catalog = renderComponentCatalog(packageRoot);
		for (const component of components) {
			expect(catalog).toContain(`## ${component.entry}\n`);
			expect(catalog).toContain(`./${component.story}#L`);
		}
	});
});
