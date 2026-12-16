import { definePlugin, defineRule } from 'vite-plus/lint/plugins';

export default definePlugin({
	rules: {
		'no-forward-ref': defineRule({
			create(context) {
				return {
					"CallExpression[callee.property.name='forwardRef'], CallExpression[callee.name='forwardRef']"(node) {
						context.report({ node, message: 'Use the React 19 ref-as-prop pattern instead of forwardRef.' });
					},
				};
			},
		}),
		'named-react-imports': defineRule({
			create(context) {
				return {
					'ImportDeclaration[source.value="react"] > :matches(ImportNamespaceSpecifier, ImportDefaultSpecifier)'(node) {
						context.report({ node, message: 'Use specific named imports from React.' });
					},
				};
			},
		}),
		'guard-play': defineRule({
			create(context) {
				return {
					"Property[key.name='play'] > :matches(ArrowFunctionExpression, FunctionExpression)"(node) {
						context.report({
							node,
							message: 'Wrap Storybook play functions with guardPlay to respect the interaction toolbar preference.',
						});
					},
				};
			},
		}),
		'manager-react-import': defineRule({
			create(context) {
				return {
					'ImportDeclaration[source.value="react"]:not(:has(ImportDefaultSpecifier))'(node) {
						context.report({ node, message: 'Storybook manager entries need a default React import for their classic JSX runtime.' });
					},
				};
			},
		}),
	},
});
