import { readFileSync } from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

import { publicComponentEntries } from '../public-api';

interface DocumentApi {
	checker: ts.TypeChecker;
	exports: Map<string, ts.Symbol>;
	modules: Map<string, Map<string, ts.Symbol>>;
	source: ts.SourceFile;
}

export function documentationApi(packageRoot: string): DocumentApi {
	const configFile = path.join(packageRoot, 'tsconfig.json');
	const config = ts.readConfigFile(configFile, ts.sys.readFile);
	if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'));
	const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, packageRoot);
	const program = ts.createProgram(parsed.fileNames, parsed.options);
	const checker = program.getTypeChecker();
	const source = program.getSourceFile(path.join(packageRoot, 'src/index.ts'));
	const symbol = source && checker.getSymbolAtLocation(source);
	if (!source || !symbol) throw new Error('Cannot read the public API for usage documentation checks.');
	const exports = new Map(checker.getExportsOfModule(symbol).map((entry) => [entry.name, entry]));
	const modules = new Map<string, Map<string, ts.Symbol>>([
		['', exports],
		...publicComponentEntries.map((entry): [string, Map<string, ts.Symbol>] => {
			const component = program.getSourceFile(path.join(packageRoot, 'src/components/ui', entry, 'index.ts'));
			const module = component && checker.getSymbolAtLocation(component);
			if (!module) throw new Error(`Cannot check the public imports for ${entry}.`);
			return [entry, new Map(checker.getExportsOfModule(module).map((item) => [item.name, item]))];
		}),
	]);
	return { checker, source, exports, modules };
}

function propTypes(checker: ts.TypeChecker, component: ts.Type): ts.Type[] {
	return component.getCallSignatures().flatMap((signature) => {
		const first = signature.getParameters()[0];
		const declaration = first?.valueDeclaration ?? first?.declarations?.[0];
		if (!first || !declaration) return [];
		const properties = checker.getTypeOfSymbolAtLocation(first, declaration);
		return properties.isUnion() ? properties.types : [properties];
	});
}

function acceptsLiteral(checker: ts.TypeChecker, literal: ts.StringLiteralType, target: ts.Type): boolean {
	if (target.isUnion()) return target.types.some((member) => acceptsLiteral(checker, literal, member));
	if (target.isTypeParameter()) {
		const constraint = target.getConstraint();
		return !constraint || acceptsLiteral(checker, literal, constraint);
	}
	return checker.isTypeAssignableTo(literal, target);
}

export function verifyUsageMarkdown(markdown: string, filename: string, api: DocumentApi): void {
	for (const match of markdown.matchAll(/```tsx\r?\n([\s\S]*?)```/g)) {
		const source = ts.createSourceFile(`${filename}.tsx`, match[1], ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
		const localExports = new Map(api.exports);
		function visit(node: ts.Node): void {
			if (
				ts.isImportDeclaration(node) &&
				ts.isStringLiteral(node.moduleSpecifier) &&
				/^@joyful[.-]tools\/neob(?:\/|$)/.test(node.moduleSpecifier.text)
			) {
				const imports = node.importClause?.namedBindings;
				if (imports && ts.isNamedImports(imports)) {
					const subpath = node.moduleSpecifier.text.match(/^@joyful[.-]tools\/neob(?:\/(.*))?$/)?.[1] ?? '';
					const available = api.modules.get(subpath);
					for (const item of imports.elements) {
						const name = item.propertyName?.text ?? item.name.text;
						const symbol = available?.get(name);
						if (!symbol) throw new Error(`${filename}: ${name} is no longer a public export of ${node.moduleSpecifier.text}.`);
						localExports.set(item.name.text, symbol);
					}
				}
			}
			if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
				const tag = node.tagName.getText(source);
				const [root, ...parts] = tag.split('.');
				const exported = localExports.get(root);
				if (exported) {
					let component = api.checker.getTypeOfSymbolAtLocation(exported, api.source);
					for (const part of parts) {
						const member = api.checker.getPropertyOfType(component, part);
						if (!member) throw new Error(`${filename}: ${tag} is no longer part of the public neob API.`);
						component = api.checker.getTypeOfSymbolAtLocation(member, api.source);
					}
					const properties = propTypes(api.checker, component);
					for (const attribute of node.attributes.properties) {
						if (!ts.isJsxAttribute(attribute)) continue;
						const name = attribute.name.getText(source);
						if (name === 'key' || /^(?:aria|data)-/.test(name)) continue;
						const symbols = properties.flatMap((type) => {
							const symbol = api.checker.getPropertyOfType(type, name);
							return symbol ? [symbol] : [];
						});
						if (symbols.length === 0) throw new Error(`${filename}: ${tag}.${name} is no longer a public prop.`);
						if (attribute.initializer && ts.isStringLiteral(attribute.initializer)) {
							const literal = api.checker.getStringLiteralType(attribute.initializer.text);
							if (
								!symbols.some((symbol) => acceptsLiteral(api.checker, literal, api.checker.getTypeOfSymbolAtLocation(symbol, api.source)))
							) {
								throw new Error(`${filename}: ${tag}.${name} no longer accepts ${attribute.initializer.getText(source)}.`);
							}
						}
					}
				}
			}
			ts.forEachChild(node, visit);
		}
		visit(source);
	}
}

export function verifyUsageDocumentation(packageRoot: string): void {
	const api = documentationApi(packageRoot);
	for (const filename of ['README.md', 'USAGE.md']) {
		verifyUsageMarkdown(readFileSync(path.join(packageRoot, filename), 'utf8'), filename, api);
	}
}
