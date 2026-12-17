import { readFileSync } from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

import { publicComponentEntries } from '../public-api';

interface PublicExport {
	name: string;
	module: string;
}

interface StoryExample {
	name: string;
	description: string;
	line: number;
}

export interface ComponentDocumentation {
	entry: string;
	name: string;
	description: string;
	exports: string[];
	story: string;
	examples: StoryExample[];
}

function sourceFile(file: string): ts.SourceFile {
	return ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
}

export function publicExports(source: ts.SourceFile): PublicExport[] {
	const exports: PublicExport[] = [];
	for (const statement of source.statements) {
		if (!ts.isExportDeclaration(statement)) {
			if (
				ts.isExportAssignment(statement) ||
				(ts.canHaveModifiers(statement) && ts.getModifiers(statement)?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword))
			) {
				throw new Error(`Use explicit named exports so agent documentation can track ${source.fileName}.`);
			}
			continue;
		}
		if (statement.isTypeOnly) continue;
		if (!statement.exportClause || !ts.isNamedExports(statement.exportClause)) {
			throw new Error(`Use explicit named exports so agent documentation can track ${source.fileName}.`);
		}
		const module = statement.moduleSpecifier;
		for (const element of statement.exportClause.elements) {
			if (!element.isTypeOnly) {
				exports.push({ name: element.name.text, module: module && ts.isStringLiteral(module) ? module.text : '' });
			}
		}
	}
	return exports;
}

function objectLiteral(node: ts.Node | undefined): ts.ObjectLiteralExpression | undefined {
	if (!node) return;
	if (ts.isObjectLiteralExpression(node)) return node;
	if (ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node)) return objectLiteral(node.expression);
}

function property(object: ts.ObjectLiteralExpression | undefined, names: string[]): ts.Expression | undefined {
	const [name, ...remaining] = names;
	if (!object) return;
	for (const member of object.properties) {
		if (!ts.isPropertyAssignment(member)) continue;
		if (!ts.isIdentifier(member.name) && !ts.isStringLiteral(member.name)) continue;
		if (member.name.text !== name) continue;
		return remaining.length === 0 ? member.initializer : property(objectLiteral(member.initializer), remaining);
	}
}

function literalText(expression: ts.Expression | undefined): string | undefined {
	if (expression && (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression))) return expression.text;
}

export function describeStories(source: ts.SourceFile): { name: string; description: string; examples: StoryExample[] } {
	let metadata: ts.ObjectLiteralExpression | undefined;
	const examples: StoryExample[] = [];
	for (const statement of source.statements) {
		if (!ts.isVariableStatement(statement)) continue;
		const exported = statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword);
		for (const declaration of statement.declarationList.declarations) {
			if (!ts.isIdentifier(declaration.name)) continue;
			const object = objectLiteral(declaration.initializer);
			if (declaration.name.text === 'meta') metadata = object;
			if (!exported || !object) continue;
			const description = literalText(property(object, ['parameters', 'docs', 'description', 'story']));
			if (!description) throw new Error(`Add a use-case description to ${source.fileName}: ${declaration.name.text}.`);
			examples.push({
				name: declaration.name.text,
				description,
				line: source.getLineAndCharacterOfPosition(statement.getStart(source)).line + 1,
			});
		}
	}
	const description = literalText(property(metadata, ['parameters', 'docs', 'description', 'component']));
	const title = literalText(property(metadata, ['title']));
	if (!description || !title || examples.length === 0) {
		throw new Error(`Add a title, component description, and useful example to ${source.fileName}.`);
	}
	const component = property(metadata, ['component']);
	return { name: component && ts.isIdentifier(component) ? component.text : title.split('/').at(-1) || title, description, examples };
}

export function componentDocumentation(packageRoot: string): { components: ComponentDocumentation[]; helpers: PublicExport[] } {
	const exports = publicExports(sourceFile(path.join(packageRoot, 'src/index.ts')));
	for (const entry of exports) {
		if (entry.module.startsWith('./components/ui/') && !publicComponentEntries.some((name) => entry.module === `./components/ui/${name}`)) {
			throw new Error(`Add ${entry.module} to public-api.ts and provide its canonical story before publishing.`);
		}
	}
	const components = publicComponentEntries.map((entry): ComponentDocumentation => {
		const module = `./components/ui/${entry}`;
		const rootExports = exports.filter((item) => item.module === module).map((item) => item.name);
		const subpathExports = publicExports(sourceFile(path.join(packageRoot, 'src/components/ui', entry, 'index.ts'))).map(
			(item) => item.name,
		);
		if (
			rootExports.length === 0 ||
			subpathExports.some((name) => !rootExports.includes(name)) ||
			rootExports.some((name) => !subpathExports.includes(name))
		) {
			throw new Error(`Align root and granular runtime exports for ${entry} before generating agent documentation.`);
		}
		const story = `src/components/ui/${entry}/${entry}.stories.tsx`;
		const description = describeStories(sourceFile(path.join(packageRoot, story)));
		const names = rootExports.filter((name) => /^[A-Z]/.test(name));
		return { entry, exports: rootExports, story, ...description, name: names.join(', ') || description.name };
	});
	return { components, helpers: exports.filter((entry) => !entry.module.startsWith('./components/ui/')) };
}

function tableText(text: string): string {
	return text.replaceAll('|', String.raw`\|`).replaceAll('\n', ' ');
}

export function renderComponentCatalog(packageRoot: string): string {
	const { components, helpers } = componentDocumentation(packageRoot);
	const lines = [
		'# Choosing a neob component',
		'',
		'<!-- Generated by bun run docs:generate from public exports and canonical Storybook descriptions. Do not edit directly. -->',
		'',
		'Before building custom UI, find the behavior here and choose the most specific suitable component. Compose existing components when a task needs several behaviors.',
		'',
		'Read [USAGE.md](./USAGE.md) for stylesheet, Tailwind, theme, Action, tooltip, and dialog setup. Check the linked declarations for exact props in this installed release.',
		'',
		'Examples below link to the same typechecked stories used by Storybook and browser tests. Their source ships with the package. Read the relevant story’s args, render function, and helpers; use the public imports shown here in your application. Storybook test imports and local source aliases belong to the examples, not your application.',
		'',
		'| Component | Use case and selection guidance |',
		'| --- | --- |',
		...components.map((component) => `| [${component.name}](#${component.entry}) | ${tableText(component.description)} |`),
		'',
	];
	for (const component of components) {
		lines.push(
			`## ${component.entry}`,
			'',
			'```tsx',
			`import { ${component.exports.join(', ')} } from '@joyful.tools/neob/${component.entry}';`,
			'```',
			'',
			`These exports are also available from \`@joyful.tools/neob\`. [Public prop types](./dist/${component.entry}.d.ts).`,
			'',
			...component.examples.map((example) => `- [${example.name}](./${component.story}#L${example.line}): ${example.description}`),
			'',
		);
	}
	lines.push(
		'## Shared helpers',
		'',
		'The root package also exports these helpers. Check [the declarations](./dist/index.d.ts) for their signatures.',
		'',
	);
	for (const helper of helpers) lines.push(`- \`${helper.name}\` (source: \`${helper.module}\`).`);
	return `${lines.join('\n')}\n`;
}
